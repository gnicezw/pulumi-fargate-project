// index.ts

// Core network infra
import "./infra/network/vpc";
import "./infra/network/security-groups";

// Supporting services
import "./infra/ecr/repo";
import "./infra/iam/ecs-roles";

// ECS resources
import "./infra/ecs/cluster";
import "./infra/ecs/task";
import "./infra/ecs/service";

// Load balancer stack
import "./infra/alb/load-balancer";
import "./infra/alb/target-group";

// Optionally: export important outputs (like a URL)
import { serviceUrl } from "./infra/alb/load-balancer";
export { serviceUrl };

