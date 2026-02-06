import { run } from '../config/db.js';

class Payment {
    constructor(data) {
        this.id = data.id;
        this.order = data.order; // Order ID
        this.method = data.method;
        this.amount = data.amount;
        this.status = data.status;
        this.referenceId = data.referenceId;
        this.recordedBy = data.recordedBy;
        this.adminNote = data.adminNote;
        this.createdAt = data.createdAt;
    }

    async save() {
        await run(
            `INSERT INTO payments (orderId, method, amount, status, referenceId, recordedBy, adminNote) VALUES (?,?,?,?,?,?,?)`,
            [this.order, this.method, this.amount, this.status, this.referenceId, this.recordedBy, this.adminNote]
        );
        // SQLite doesn't easily return the last row ID in the object without fetching, but for this use case we often don't need it immediately in the object context if we don't re-query.
        return this;
    }
}

export default Payment;