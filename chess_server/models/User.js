import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    username: {type:String, required:true},
    email: {type:String, required:true, unique:true},
    password: {type:String, required:true},
    
    // USER STATS
    wins: {type:Number, default:0},
    losses: {type:Number, default:0},
    draws: {type:Number, default:0},
    level:{type:Number, default:1},
    },
    {
    timestamps: true}
);

const User = mongoose.model("User", userSchema);
export default User;