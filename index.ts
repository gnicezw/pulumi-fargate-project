/**
 * index.ts
 *
 * PREAMBLE:
 * Minimal entrypoint: create SG, log group, cluster, task, service.
 * Expose a couple of outputs for easy CLI use.
 */

// Networking
import "./infra/network/security-groups";

// Logs (provisioned before tasks need them)
import "./infra/logs/log-group";

// ECS resources
import "./infra/ecs/cluster";
import "./infra/ecs/task";
import "./infra/ecs/service";

// Re-export stack outputs
export { clusterName } from "./infra/ecs/cluster";
export { serviceName } from "./infra/ecs/service";
