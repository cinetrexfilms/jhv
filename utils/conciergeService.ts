import { CartItem, Address } from "../types";

export const CONCIERGE_CONFIG = {
    INSTAGRAM_HANDLE: 'deuzandco',
    WHATSAPP_NUMBER: '919876543210', 
    EMAIL_ADDRESS: 'deuzandco@gmail.com',
    SLA_COPY: 'Our curators typically respond within 2 hours during business hours (9 AM - 9 PM IST).',
    FALLBACK_COPY: 'Secure link blocked? Copy the encrypted message below and send it manually.',
    IG_PROFILE_URL: 'https://www.instagram.com/deuzandco'
};

export const generateConciergeMessage = (
    orderCode: string, 
    total: number, 
    items: CartItem[] | any[], // Support both typed and raw item arrays
    address: Address | any 
) => {
    // 1. Format Items List with strict detail (Name + Size + Price)
    const itemsList = items.map(i => {
        const sizeStr = i.selectedSize || i.variant ? ` | Size: ${i.selectedSize || i.variant}` : '';
        return `• ${i.title}${sizeStr}\n  Price: ₹${(i.price || 0).toLocaleString('en-IN')}`;
    }).join('\n\n');

    // 2. Construct Full Address safely
    const addrParts = [
        address.house, 
        address.street, 
        address.landmark, 
        address.city, 
        address.state, 
        address.pincode
    ].filter(part => part && typeof part === 'string' && part.trim().length > 0);
    
    const fullAddress = addrParts.join(', ');

    // 3. Strict Template Enforcing All Data Points
    return `OFFICIAL ACQUISITION REQUEST
--------------------------------
Order Ref: ${orderCode}
--------------------------------

REQ. ARTIFACTS:
${itemsList}

Total Allocation Value: ₹${total.toLocaleString('en-IN')}

CLIENT REGISTRY:
Name: ${address.fullName || 'N/A'}
Contact: ${address.mobile || 'N/A'}
Email: ${address.email || 'N/A'}
Shipping Address: ${fullAddress || 'N/A'}

I request curator review to finalize this dossier.`;
};

export const getContactUrl = (method: string, message: string, orderCode: string) => {
    const encoded = encodeURIComponent(message);
    const subject = encodeURIComponent(`Acquisition Inquiry: ${orderCode}`);

    switch (method) {
        case 'instagram':
            // Uses ig.me for direct message deep linking with autofill to specific handle
            return `https://ig.me/m/${CONCIERGE_CONFIG.INSTAGRAM_HANDLE}?text=${encoded}`;
        case 'whatsapp':
            return `https://wa.me/${CONCIERGE_CONFIG.WHATSAPP_NUMBER}?text=${encoded}`;
        case 'email':
            return `mailto:${CONCIERGE_CONFIG.EMAIL_ADDRESS}?subject=${subject}&body=${encoded}`;
        default:
            return '';
    }
};

export const getInteractionDetails = (method: string) => {
    switch (method) {
        case 'instagram':
            return { target: `@${CONCIERGE_CONFIG.INSTAGRAM_HANDLE}`, channel: 'instagram' };
        case 'whatsapp':
            return { target: `+${CONCIERGE_CONFIG.WHATSAPP_NUMBER}`, channel: 'whatsapp' };
        case 'email':
            return { target: CONCIERGE_CONFIG.EMAIL_ADDRESS, channel: 'email' };
        default:
            return { target: 'Unknown', channel: 'unknown' };
    }
};