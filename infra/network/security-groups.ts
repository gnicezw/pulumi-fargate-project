/**
 * security-groups.ts
 *
 * PREAMBLE:
 * Create a simple Security Group in the Default VPC that allows inbound TCP/3000
 * from anywhere (demo only) and all outbound traffic. This avoids relying on any
 * pre-existing SG and keeps the preview deterministic.
 */

import * as aws from "@pulumi/aws";

// ⚠️ Replace with your actual Default VPC ID (you printed it earlier).
const DEFAULT_VPC_ID = "vpc-0bc902768c51bde96";

export const appSecurityGroup = new aws.ec2.SecurityGroup("app-sg", {
  vpcId: DEFAULT_VPC_ID,
  description: "Demo SG: allow inbound 3000/tcp; allow all egress",
  ingress: [
    { protocol: "tcp", fromPort: 3000, toPort: 3000, cidrBlocks: ["0.0.0.0/0"] },
  ],
  egress: [
    { protocol: "-1", fromPort: 0, toPort: 0, cidrBlocks: ["0.0.0.0/0"] },
  ],
});

