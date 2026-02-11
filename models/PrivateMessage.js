const mongoose = require('mongoose');

const privateMessageSchema = new mongoose.Schema({
    from_user: {
        type: String,
        required: [true, 'Sender username is required'],
        trim: true
    },
    to_user: {
        type: String,
        required: [true, 'Recipient username is required'],
        trim: true
    },
    message: {
        type: String,
        required: [true, 'Message content is required']
    },
    date_sent: {
        type: String,
        default: () => {
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const year = now.getFullYear();
            let hours = now.getHours();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            const minutes = String(now.getMinutes()).padStart(2, '0');
            return `${month}-${day}-${year} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
        }
    }
});

module.exports = mongoose.model('PrivateMessage', privateMessageSchema);
