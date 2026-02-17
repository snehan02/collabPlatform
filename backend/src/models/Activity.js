const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    boardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g., "moved task", "commented", "assigned"
    details: { type: String }, // e.g., "Task 'Fix Bug' from Todo to Done"
    entityId: { type: mongoose.Schema.Types.ObjectId }, // ID of the task/list involved
    entityType: { type: String, enum: ['Task', 'List', 'Board', 'Comment'] }
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
