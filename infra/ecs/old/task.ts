import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

/**
 * Pulumi Config lets you store parameters (e.g. Docker image URI).
 * You can set this with:
 *   pulumi config set image <your ECR image URL>
 */
const cfg = new pulumi.Config();
const image = cfg.get("image") || "939553826822.dkr.ecr.ap-southeast-2.amazonaws.com/awsfundamentals:latest";

/**
 * Execution Role:
 * - ECS uses this role to pull images from ECR and push logs to CloudWatch.
 * - Attached policy: AmazonECSTaskExecutionRolePolicy (predefined by AWS).
 */
const execRole = new aws.iam.Role("ecsExecRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
});

new aws.iam.RolePolicyAttachment("ecsExecRolePolicy", {
  role: execRole.name,
  policyArn: aws.iam.ManagedPolicies.AmazonECSTaskExecutionRolePolicy,
});

/**
 * Task Role:
 * - This is the IAM role assumed by your running containers.
 * - Example: if your app needs S3 access, attach S3 policies here.
 * - For now, it’s just a blank role (no extra policies).
 */
const taskRole = new aws.iam.Role("ecsTaskRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({ Service: "ecs-tasks.amazonaws.com" }),
});

/**
 * ECS Task Definition:
 * - Family: logical name for the task.
 * - RequiresCompatibilities: "FARGATE" means it runs serverless (no EC2 needed).
 * - CPU/Memory: smallest size (256/512) just to get started.
 * - Container Definition: describes the Docker container to run.
 */
export const taskDef = new aws.ecs.TaskDefinition("appTask", {
  family: "appTask",                  // ECS task family name
  requiresCompatibilities: ["FARGATE"],
  cpu: "256",                         // 0.25 vCPU
  memory: "512",                      // 512 MB RAM
  networkMode: "awsvpc",              // Required for Fargate
  executionRoleArn: execRole.arn,     // Role ECS uses to pull image/logs
  taskRoleArn: taskRole.arn,          // Role given to the container itself
  runtimePlatform: {
    operatingSystemFamily: "LINUX",
    cpuArchitecture: "X86_64",
  },
  containerDefinitions: JSON.stringify([
    {
      name: "app",                    // Container name
      image,                          // Docker image from ECR
      essential: true,                // Required container
      portMappings: [
        { containerPort: 3000, protocol: "tcp" }, // Expose port 3000
      ],
      logConfiguration: {
        logDriver: "awslogs",         // Send logs to CloudWatch
        options: {
          "awslogs-group": "/ecs/app",
          "awslogs-region": process.env.AWS_REGION || "ap-southeast-2",
          "awslogs-stream-prefix": "ecs",
        },
      },
      environment: [
        { name: "NODE_ENV", value: "production" }, // Example env var
      ],
    },
  ]),
});

