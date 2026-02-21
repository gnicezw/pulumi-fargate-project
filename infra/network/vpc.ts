/**
 * vpc.ts
 *
 * PREAMBLE:
 * For a fast "hello world", we reuse the AWS account's **Default VPC** instead of
 * creating a brand-new one. We *look up* that VPC and its subnets so our ECS
 * service can attach to known networking resources immediately.
 *
 * What this file does:
 *  1) Looks up the Default VPC (no new VPC is created).
 *  2) Finds all subnets in that VPC (these are typically public subnets in default setups).
 *  3) Exports the VPC ID and the list of subnet IDs for other modules (like the ECS service).
 *
 * NOTE:
 * - This is perfect for initial testing. Later, you can replace this with a custom VPC module
 *   that creates private/public subnets, NAT, etc.
 */

import * as aws from "@pulumi/aws";

// Lookup the account's Default VPC (no resource is created; it's a data-source lookup).
export const defaultVpc = aws.ec2.getVpcOutput({ default: true });

// Get all subnets in that VPC (again, lookup only).
export const defaultSubnets = aws.ec2.getSubnetsOutput({
  filters: [{ name: "vpc-id", values: [defaultVpc.id] }],
});

// Convenient export of just the subnet ID list (array of strings).
export const subnetIds = defaultSubnets.apply(s => s.ids);

