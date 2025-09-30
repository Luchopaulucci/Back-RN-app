import express from "express";
import { ENV } from "./config/env.js";
import { db } from "./config/db.js";
import { favoritesTable } from "./db/schema.js";
import { eq, and } from "drizzle-orm";
import job from "./config/cron.js";

const app = express();
const PORT = ENV.PORT;

if (ENV.NODE_ENV === "production"){ job.start };

app.use(express.json());

//GET ENDPOINT
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true });
});

//GET ENDPOINT
app.get("/api/favorites/:userId", async (req, res) =>{
  try {
    const { userId } = req.params;

    const userFavorites = await db.select().from(favoritesTable).where(eq(favoritesTable.userId,userId))

    res.status(200).json(userFavorites);
  } catch (error) {
    console.log("Error al obtener favoritos: " + error);
    res.status(500).json({ error: "Algo salio mal" });
  }
})

//POST ENDPOINT
app.post("/api/favorites", async (req, res) => {
  try {
    const { userId, recipeId, title, image, cookTime, servings } = req.body;

    if (!userId || !recipeId || !title) {
      return res.status(400).json({ rror: "Faltan datos" });
    }

    const newFavorite = await db
      .insert(favoritesTable)
      .values({ userId, recipeId, title, image, cookTime, servings })
      .returning();

    res.status(201).json(newFavorite[0]);
  } catch (error) {
    console.log("Error al agregar un favorito: " + error);
    res.status(500).json({ error: "Algo salio mal" });
  }
});

//DELETE ENDPOINT
app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {
  try {
    const { userId, recipeId } = req.params;

    await db
      .delete(favoritesTable)
      .where(
        and(
          eq(favoritesTable.userId, userId),
          eq(favoritesTable.recipeId, parseInt(recipeId))
        )
      );

    res.status(200).json({ message: "Se elimino el favorito con exito" });
  } catch (error) {
    console.log("Error al eliminar un favorito: " + error);
    res.status(500).json({ error: "Algo salio mal" });
  }
});

app.listen(PORT, () => {
  console.log("Servidor esta corriendo en el puerto: " + PORT);
});
