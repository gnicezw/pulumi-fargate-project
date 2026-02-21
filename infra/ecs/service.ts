/**
 * service.ts
 *
 * PREAMBLE:
 * Minimal ECS Service definition:
 * - Runs 1 Fargate task in your Default VPC subnets.
 * - Assigns a public IP (so you can reach it directly for now).
 * - Exports the service name for easy CLI lookups.
 *
 * NOTE: No runtime AWS SDK calls here (no “IP scraping”).
 *       We’ll get the IP via AWS CLI instead.
 */

import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";
import { cluster } from "./cluster";
import { taskDef } from "./task";
import { appSecurityGroup } from "../network/security-groups";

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

// Stack output: real, deployed ECS service name (includes suffix)
export const serviceName = service.name;
