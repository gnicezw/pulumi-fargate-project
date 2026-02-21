/**
 * task.ts
 *
 * PREAMBLE:
 * - Defines IAM roles for ECS: execution role + (empty) task role.
 * - Defines the Task Definition used by the service.
 * - Sends container logs to CloudWatch Logs group "/ecs/app".
 * - Depends on the log group so tasks never fail due to "log group missing".
 */

import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";
import { appLogGroup } from "../logs/log-group";

/**
 * Image comes from Pulumi config (set with `pulumi config set image <uri>`).
 * Fallback to your ECR image if not set.
 */
const cfg = new pulumi.Config();
const image = cfg.get("image") || "939553826822.dkr.ecr.ap-southeast-2.amazonaws.com/awsfundamentals:latest";

/** Execution role: lets ECS pull images & write logs */
const execRole = new aws.iam.Role("ecsExecRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
});

// Attach the standard AWS-managed execution policy
new aws.iam.RolePolicyAttachment("ecsExecRolePolicy", {
  role: execRole.name,
  // Prefer Pulumi constant; fallback ARN shown below if needed
  policyArn: aws.iam.ManagedPolicy.AmazonECSTaskExecutionRolePolicy,
  // policyArn: "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy",
});

/** Task role: assumed by your containers (add policies if your app needs AWS access) */
const taskRole = new aws.iam.Role("ecsTaskRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
});

/** Task Definition: tiny Fargate task exposing port 3000 */
export const taskDef = new aws.ecs.TaskDefinition("appTask", {
  family: "appTask",
  requiresCompatibilities: ["FARGATE"],
  cpu: "256",
  memory: "512",
  networkMode: "awsvpc",
  executionRoleArn: execRole.arn,
  taskRoleArn: taskRole.arn,
  runtimePlatform: {
    operatingSystemFamily: "LINUX",
    cpuArchitecture: "X86_64",
  },
  containerDefinitions: JSON.stringify([
    {
      name: "app",
      image,
      essential: true,
      portMappings: [{ containerPort: 3000, protocol: "tcp" }],
      logConfiguration: {
        logDriver: "awslogs",
        options: {
          // Must match the LogGroup defined in ../logs/log-group.ts
          "awslogs-group": "/ecs/app",
          "awslogs-region": process.env.AWS_REGION || "ap-southeast-2",
          "awslogs-stream-prefix": "ecs",
        },
      },
      environment: [
        { name: "NODE_ENV", value: "production" },
      ],
    },
  ]),
}, {
  // Ensure log group exists before this task definition is finalized
  dependsOn: [appLogGroup],
});
