/**
 * DEUZ & CO Strict Order Lifecycle
 * Enforces the progression: PENDING_CONCIERGE -> PAYMENT_CONFIRMED -> IN_PRODUCTION -> SHIPPED -> DELIVERED
 */

const ALLOWED_TRANSITIONS = {
    // Initial State: Waiting for Admin/Concierge to review and send payment link
    PENDING_CONCIERGE: ['PAYMENT_CONFIRMED', 'CANCELLED'],
    
    // Payment verified: Inventory is officially allocated permanently
    PAYMENT_CONFIRMED: ['IN_PRODUCTION', 'SHIPPED', 'CANCELLED'],
    
    // Manufacturing/Preparation Phase
    IN_PRODUCTION: ['SHIPPED', 'CANCELLED'],
    
    // Dispatched to logistics
    SHIPPED: ['DELIVERED', 'CANCELLED'],
    
    // Terminal States (No further actions usually, but Cancel allowed for returns)
    DELIVERED: ['CANCELLED'], 
    CANCELLED: []
};

/**
 * Validates if a transition is legal.
 * @param {string} currentStatus 
 * @param {string} nextStatus 
 * @returns {boolean}
 */
export const canTransition = (currentStatus, nextStatus) => {
    // Idempotency: Allow staying in same state (e.g. updating details)
    if (currentStatus === nextStatus) return true;
    
    // Admin Override for Cancellations: Can cancel almost anytime
    if (nextStatus === 'CANCELLED') {
        return true; 
    }

    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
    return allowed.includes(nextStatus);
};

/**
 * Helper to update order status with audit trail.
 * @param {Object} order Mongoose document
 * @param {string} nextStatus Target status
 * @param {string} changedBy ID of user/admin or 'System'
 * @param {string} note Optional note
 * @throws {Error} if transition is invalid
 */
export const transitionOrder = async (order, nextStatus, changedBy = 'System', note = '') => {
    if (!order) throw new Error('Order not provided');

    if (!canTransition(order.orderStatus, nextStatus)) {
        throw new Error(`Invalid state transition: Cannot move from ${order.orderStatus} to ${nextStatus}`);
    }

    // Apply Status
    order.orderStatus = nextStatus;

    // Record History (Audit Log)
    order.statusHistory.push({
        status: nextStatus,
        timestamp: new Date(),
        changedBy,
        note
    });

    return order;
};