import express from 'express';
import cors from "cors";
import {Category, Product, StockMovement, Supplier, User} from './src/models/index.js';
import db from './src/config/database/database.js';
import { dataBaseConnect } from './src/config/database/database.js';
import categoryRT from "./src/routes/categoryRT.js";
import productRT from "./src/routes/productRT.js";
import stockMovementRT from "./src/routes/stockMovementRT.js";
import supplierRT from "./src/routes/supplierRT.js";
import userRT from "./src/routes/userRT.js";
import "dotenv/config"; 

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT;

app.use("/products", productRT);
app.use("/categories", categoryRT);
app.use("/suppliers", supplierRT);
app.use("/stock-movements", stockMovementRT);
app.use("/users", userRT)


const boot = async () => {
    try {
        await dataBaseConnect();
        app.listen(port, () => {
            console.log(`🚀 Server is running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('❌ Error starting the server:', error);
    }
};

boot(port);