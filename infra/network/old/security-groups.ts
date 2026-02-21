/**
 * security-groups.ts
 *
 * PREAMBLE:
 * This file creates a simple **Security Group** in the Default VPC that allows:
 *   - Inbound TCP on port 3000 from anywhere (0.0.0.0/0) — easy for demo/testing.
 *   - All outbound traffic (typical default).
 *
 * For production:
 *   - Lock inbound to an ALB security group or to your own IP.
 *   - Adjust ports to your application listener (e.g. 80/443 behind an ALB).
 */

import * as aws from "@pulumi/aws";
import { defaultVpc } from "./vpc";

// Security Group allowing inbound to port 3000 (your container's port) from anywhere.
// Change 3000 if your container listens on a different port.
export const appSecurityGroup = new aws.ec2.SecurityGroup("app-sg", {
  vpcId: defaultVpc.id,
  description: "Allow inbound to app port (3000) for demo; all outbound allowed.",
  ingress: [
    {
      protocol: "tcp",
      fromPort: 3000,
      toPort: 3000,
      cidrBlocks: ["0.0.0.0/0"], // ⚠️ Wide open for quick testing
    },
  ],
  egress: [
    {
      protocol: "-1",     // all protocols
      fromPort: 0,
      toPort: 0,
      cidrBlocks: ["0.0.0.0/0"],
    },
  ],
});

