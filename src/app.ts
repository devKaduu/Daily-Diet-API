import fastify from "fastify";
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from "fastify-type-provider-zod";
import { usersRoutes } from "./routes/user-create";

import cookie from "@fastify/cookie";
import { mealsRoutes } from "./routes/meal-create";

export const app = fastify().withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(cookie);

app.register(usersRoutes);
app.register(mealsRoutes);
