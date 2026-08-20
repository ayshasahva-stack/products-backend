import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: String,
    otp: String,
    isVerified: {
        type: Boolean,
        default: false
    },
    otpExpire:Date
})

export default mongoose.model("User", userSchema)