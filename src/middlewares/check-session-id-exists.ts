import type { FastifyReply, FastifyRequest } from "fastify";
import type { User } from "../../generated/prisma/client";
import { prisma } from "../lib/prisma";

declare module "fastify" {
  interface FastifyRequest {
    user: User;
  }
}

export async function checkSessionIdExists(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  const sessionId = request.cookies.sessionId;

  if (!sessionId) {
    return reply.status(401).send({
      message: "Unauthorized",
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      session_id: sessionId,
    },
  });

  if (!user) {
    return reply.status(401).send({
      message: "Unauthorized",
    });
  }

  request.user = user;
}
