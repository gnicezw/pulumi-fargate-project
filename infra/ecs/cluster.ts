/**
 * cluster.ts
 *
 * PREAMBLE:
 * This file defines the ECS Cluster — the logical grouping of ECS services
 * and tasks that will run on AWS Fargate (serverless containers).
 *
 * Think of an ECS Cluster like a “container orchestrator playground”:
 *   - You create one cluster per environment (dev/stage/prod).
 *   - It doesn’t cost anything by itself, it just groups resources.
 */

import * as aws from "@pulumi/aws";

// Define a new ECS cluster named "appCluster".
// This is the container orchestration environment where our tasks/services run.
export const cluster = new aws.ecs.Cluster("appCluster");

import * as pulumi from "@pulumi/pulumi";

export const clusterName = cluster.name;

