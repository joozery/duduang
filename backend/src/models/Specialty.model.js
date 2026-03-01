import mongoose from 'mongoose';

const specialtySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String, // คำอธิบายสั้นๆ (เผื่อไว้)
        default: ''
    },
    category: {
        type: String,
        default: 'ทั่วไป'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    order: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const Specialty = mongoose.model('Specialty', specialtySchema);

export default Specialty;
