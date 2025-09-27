import express from "express"
import {ENV} from "./config/env.js"

const app = express();
const PORT = ENV.PORT;

app.get("/api/healt", (req, res) => {
    res.status(200).json({success: true });
});

app.listen(PORT, ()=>{
    console.log("Servidor esta corriendo en el puerto: " + PORT);
});