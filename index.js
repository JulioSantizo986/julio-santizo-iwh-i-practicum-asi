require("dotenv").config();
const express = require("express");
const axios = require("axios");
const app = express();

app.use(express.urlencoded({ extended: true }));
app.set("view engine", "pug");
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;
const HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY;

// Nombre técnico del objeto personalizado (ajústalo si tu API dice otro)
const CUSTOM_OBJECT = "p_cines";

// Página principal: muestra los cines en la tabla
app.get("/", async (req, res) => {
  try {
    // Pedimos las propiedades necesarias para la vista
    const response = await axios.get(
      `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT}?properties=nombre,genero,estreno`,
      {
        headers: {
          Authorization: `Bearer ${HUBSPOT_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const cines = response.data.results || [];
    console.log("📦 Datos obtenidos desde HubSpot:", cines);

    // Renderiza la página con los datos
    res.render("homepage", { cines });
  } catch (err) {
    console.error("Error al obtener los cines:", err.response?.data || err.message);
    res.send("Error al obtener los cines: " + (err.response?.data?.message || err.message));
  }
});

// Mostrar formulario para agregar un cine
app.get("/updates", (req, res) => {
  res.render("updates");
});

// Crear un nuevo cine en HubSpot
app.post("/updates", async (req, res) => {
  const { nombre, genero, estreno } = req.body;

  try {
    await axios.post(
      `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT}`,
      {
        properties: { nombre, genero, estreno },
      },
      {
        headers: {
          Authorization: `Bearer ${HUBSPOT_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(`Cine creado correctamente: ${nombre}`);
    res.redirect("/");
  } catch (err) {
    console.error("Error al crear el cine:", err.response?.data || err.message);
    res.send("Error al crear el cine: " + (err.response?.data?.message || err.message));
  }
});

//Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});


