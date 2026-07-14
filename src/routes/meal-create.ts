import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../lib/prisma";
import { checkSessionIdExists } from "../middlewares/check-session-id-exists";

export const mealsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", checkSessionIdExists);

  app.post(
    "/meals",
    {
      schema: {
        body: z.object({
          name: z.string(),
          description: z.string().optional(),
          date: z.iso.datetime(),
          isPartOfDiet: z.boolean(),
        }),
      },
    },
    async (request, reply) => {
      const { name, description, date, isPartOfDiet } = request.body;

      await prisma.meal.create({
        data: {
          name,
          description: description ?? null,
          date: new Date(date),
          isPartOfDiet,
          userId: request.user.id,
        },
      });

      return reply.status(201).send({
        message: "Meal created successfully",
      });
    },
  );

  app.get("/meals", async (request, reply) => {
    const meals = await prisma.meal.findMany({
      where: {
        userId: request.user.id,
      },
      orderBy: {
        date: "desc",
      },
    });

    return reply.status(200).send({ meals });
  });

  app.get("/meals/metrics", async (request, reply) => {
    const meals = await prisma.meal.findMany({
      where: {
        userId: request.user.id,
      },
      orderBy: {
        date: "asc",
      },
    });

    const totalMeals = meals.length;
    const totalMealsWithinDiet = meals.filter((meal) => meal.isPartOfDiet).length;
    const totalMealsOutsideDiet = totalMeals - totalMealsWithinDiet;

    let bestSequenceWithinDiet = 0;
    let currentSequence = 0;

    for (const meal of meals) {
      if (meal.isPartOfDiet) {
        currentSequence += 1;
        bestSequenceWithinDiet = Math.max(bestSequenceWithinDiet, currentSequence);
      } else {
        currentSequence = 0;
      }
    }

    return reply.status(200).send({
      totalMeals,
      totalMealsWithinDiet,
      totalMealsOutsideDiet,
      bestSequenceWithinDiet,
    });
  });

  app.get(
    "/meals/:id",
    {
      schema: {
        params: z.object({
          id: z.coerce.number(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;

      const meal = await prisma.meal.findFirst({
        where: {
          id,
          userId: request.user.id,
        },
      });

      if (!meal) {
        return reply.status(404).send({
          message: "Meal not found",
        });
      }

      return reply.status(200).send({ meal });
    },
  );

  app.put(
    "/meals/:id",
    {
      schema: {
        params: z.object({
          id: z.coerce.number(),
        }),
        body: z.object({
          name: z.string(),
          description: z.string().optional(),
          date: z.iso.datetime(),
          isPartOfDiet: z.boolean(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const { name, description, date, isPartOfDiet } = request.body;

      const result = await prisma.meal.updateMany({
        where: {
          id,
          userId: request.user.id,
        },
        data: {
          name,
          description: description ?? null,
          date: new Date(date),
          isPartOfDiet,
        },
      });

      if (result.count === 0) {
        return reply.status(404).send({
          message: "Meal not found",
        });
      }

      return reply.status(200).send({
        message: "Meal updated successfully",
      });
    },
  );

  app.delete(
    "/meals/:id",
    {
      schema: {
        params: z.object({
          id: z.coerce.number(),
        }),
      },
    },
    async (request, reply) => {
      const { id } = request.params;

      const result = await prisma.meal.deleteMany({
        where: {
          id,
          userId: request.user.id,
        },
      });

      if (result.count === 0) {
        return reply.status(404).send({
          message: "Meal not found",
        });
      }

      return reply.status(200).send({
        message: "Meal deleted successfully",
      });
    },
  );
};
