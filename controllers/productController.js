import Product from "../models/Product.js"


export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, stock, createdAt } = req.body

        if (!name || !price) {
            return res.status(400).json({ message: "all fields required" })
        }
        const newProduct = new Product({
            name,
            description,
            price,
            category,
            stock,
            image: req.file?.filename || null

        })

        await newProduct.save()
        res.status(200).json({ message: "product created succcessfully" })


    } catch (error) {
        console.log("internal server error");
        res.status(500).json({ message: "internal server error" })
    }
}

export const getProducts = async (req, res) => {
    try {
        const products = await Product.find();

        if (products.length === 0) {
            return res.status(401).json({ message: "empty products" })
        }
        res.status(200).json({ products });

    } catch (error) {

        res.status(500).json({ message: "internale server error" });
    }

}