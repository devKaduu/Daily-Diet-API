import { randomUUID } from "crypto";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../lib/prisma";

export const usersRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/user",
    {
      schema: {
        body: z.object({
          email: z.email(),
          name: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const { email, name } = request.body;

      let sessionId = request.cookies.sessionId;

      if (!sessionId) {
        sessionId = randomUUID();

        reply.setCookie("sessionId", sessionId, {
          path: "/",
          maxAge: 60 * 60 * 24 * 7, // 7 days
        });
      }

      const user = await prisma.user.create({
        data: {
          email,
          name: name ?? null,
          session_id: sessionId,
        },
      });

      return reply.status(201).send({
        message: "User created successfully",
      });
    },
  );
};
