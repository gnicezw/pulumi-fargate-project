/**
 * service.ts
 *
 * PREAMBLE:
 * ECS Service controls *how many* tasks run and *where* (which subnets/SGs).
 * Here we:
 *   - Attach the service to our ECS Cluster.
 *   - Point it at the TaskDefinition (container spec).
 *   - Plug in Default VPC subnets + a simple Security Group for quick testing.
 *
 * Result:
 *   - One Fargate task, in public subnets (assignPublicIp: true), reachable on port 3000.
 *   - Later, you can swap to private subnets + ALB.
 */

import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";
import { cluster } from "./cluster";
import { taskDef } from "./task";
import { appSecurityGroup } from "../network/security-groups";

// Import AWS SDK for runtime lookups
import * as AWS from "aws-sdk";

// Replace with the three Default VPC subnets you printed.
const SUBNETS = [
  "subnet-0bedee65e92189360",
  "subnet-03f287faed020e11e",
  "subnet-0b52c3eb9a0ddf1f9",
];

export const service = new aws.ecs.Service("appSvc", {
  cluster: cluster.arn,
  desiredCount: 1,
  launchType: "FARGATE",
  taskDefinition: taskDef.arn,
  networkConfiguration: {
    assignPublicIp: true,          // simple demo; public IP per task
    subnets: SUBNETS,              // explicit, known-good subnets
    securityGroups: [appSecurityGroup.id],
  },
});

// Stack outputs for convenience
export const serviceName = service.name;

/**
 * Fetch public IP of the first running task’s ENI.
 * ⚠️ Demo-only: assumes at least one task is running and public IP attached.
 */
export const servicePublicIp = pulumi.output(service.id).apply(async () => {
  const ecs = new AWS.ECS({ region: process.env.AWS_REGION || "ap-southeast-2" });
  const ec2 = new AWS.EC2({ region: process.env.AWS_REGION || "ap-southeast-2" });

  // List tasks in the service
  const tasks = await ecs.listTasks({
    cluster: await cluster.name,
    serviceName: await service.name,
  }).promise();

  if (!tasks.taskArns || tasks.taskArns.length === 0) return "No tasks running";

  // Get ENI attachment from the first task
  const taskDesc = await ecs.describeTasks({
    cluster: await cluster.name,
    tasks: [tasks.taskArns[0]],
  }).promise();

  const eni = taskDesc.tasks?.[0]?.attachments?.[0]?.details?.find((d: any) => d.name === "networkInterfaceId")?.value;
  if (!eni) return "No ENI found";

  // Lookup ENI public IP
  const eniDesc = await ec2.describeNetworkInterfaces({ NetworkInterfaceIds: [eni] }).promise();
  return eniDesc.NetworkInterfaces?.[0]?.Association?.PublicIp || "No Public IP";
});
