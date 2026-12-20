import {Product} from '../models/index.js'



const productCreate = async (req, res) => {
    const { name, description, sku, price, quantity, category_id, supplier_id } = req.body;
    try {
        const product = await Product.create({ name, description,sku, price, quantity, category_id, supplier_id });
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};


const productUpdate = async (req, res) => {
    const { id } = req.params;
    const { name, description, sku, price, quantity, category_id, supplier_id } = req.body;

    try {
        const product = await Product.findByPk(id);
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }
        await product.update({ name, description, sku, price, quantity, category_id, supplier_id });
        res.status(200).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};


const productDelete = async (req, res) => {
    const { id } = req.params;
    try {
        const product = await Product.findByPk(id);
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }
        await product.destroy();
        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};



 const getAllProducts = async (req, res) => {
    try {
        const products = await Product.findAll();
        res.status(200).json(products);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
 };



 export { productCreate, productUpdate, productDelete, getAllProducts };