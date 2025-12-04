/**
 * Chennai Metro Fare Calculation System
 * Distance-based fare with various discounts
 */

const MetroFare = (function() {
    
    // Fare slabs based on Chennai Metro official rates
    const FARE_SLABS = [
        { maxKm: 2, fare: 10 },
        { maxKm: 4, fare: 15 },
        { maxKm: 6, fare: 20 },
        { maxKm: 8, fare: 25 },
        { maxKm: 10, fare: 30 },
        { maxKm: 14, fare: 35 },
        { maxKm: 18, fare: 40 },
        { maxKm: 22, fare: 45 },
        { maxKm: Infinity, fare: 50 }
    ];
    
    // Discount types
    const DISCOUNT_TYPES = {
        NONE: { id: 'none', name: 'Cash/Token', discount: 0 },
        METRO_CARD: { id: 'card', name: 'Metro Card', discount: 0.20 },
        STUDENT: { id: 'student', name: 'Student', discount: 0.25 },
        SENIOR: { id: 'senior', name: 'Senior Citizen', discount: 0.25 },
        CHILD: { id: 'child', name: 'Child (5-12)', discount: 0.50 },
        FREE: { id: 'free', name: 'Child (<5)', discount: 1.0 }
    };
    
    // Passenger types
    const PASSENGER_TYPES = {
        ADULT: { id: 'adult', name: 'Adult', discount: 0 },
        SENIOR: { id: 'senior', name: 'Senior Citizen (60+)', discount: 0.25 },
        STUDENT: { id: 'student', name: 'Student', discount: 0.25 },
        CHILD: { id: 'child', name: 'Child (5-12)', discount: 0.50 },
        INFANT: { id: 'infant', name: 'Infant (<5)', discount: 1.0 }
    };
    
    // Calculate base fare from distance
    function getBaseFare(distanceKm) {
        for (const slab of FARE_SLABS) {
            if (distanceKm <= slab.maxKm) {
                return slab.fare;
            }
        }
        return FARE_SLABS[FARE_SLABS.length - 1].fare;
    }
    
    // Calculate fare for a route
    function calculateFare(route, options = {}) {
        const {
            passengerType = 'adult',
            paymentMethod = 'cash',
            quantity = 1
        } = options;
        
        if (!route || !route.found) {
            return { error: 'Invalid route', fare: 0 };
        }
        
        const distance = route.distance;
        const baseFare = getBaseFare(distance);
        
        // Apply passenger discount
        const passengerInfo = PASSENGER_TYPES[passengerType.toUpperCase()] || PASSENGER_TYPES.ADULT;
        let fareAfterPassengerDiscount = baseFare * (1 - passengerInfo.discount);
        
        // Apply payment method discount (Metro Card)
        let paymentDiscount = 0;
        if (paymentMethod === 'card') {
            paymentDiscount = 0.20;
        }
        
        let finalFare = fareAfterPassengerDiscount * (1 - paymentDiscount);
        
        // Round to nearest rupee
        finalFare = Math.round(finalFare);
        
        // Ensure minimum fare
        if (passengerInfo.discount < 1.0) {
            finalFare = Math.max(finalFare, 10);
        } else {
            finalFare = 0; // Free for infants
        }
        
        return {
            baseFare: baseFare,
            distance: Math.round(distance * 100) / 100,
            passengerType: passengerInfo.name,
            passengerDiscount: passengerInfo.discount * 100,
            paymentMethod: paymentMethod === 'card' ? 'Metro Card' : 'Cash/Token',
            paymentDiscount: paymentDiscount * 100,
            singleFare: finalFare,
            quantity: quantity,
            totalFare: finalFare * quantity,
            breakdown: {
                base: baseFare,
                afterPassengerDiscount: Math.round(fareAfterPassengerDiscount),
                afterPaymentDiscount: finalFare
            }
        };
    }
    
    // Calculate fare between two stations
    function calculateFareBetweenStations(fromId, toId, options = {}) {
        const route = MetroGraph.findShortestPath(fromId, toId);
        return calculateFare(route, options);
    }
    
    // Get fare matrix (for fare chart display)
    function getFareMatrix() {
        const matrix = [];
        
        for (const slab of FARE_SLABS) {
            matrix.push({
                distance: slab.maxKm === Infinity ? '22+' : `0-${slab.maxKm}`,
                cashFare: slab.fare,
                cardFare: Math.round(slab.fare * 0.8),
                studentFare: Math.round(slab.fare * 0.75),
                seniorFare: Math.round(slab.fare * 0.75),
                childFare: Math.round(slab.fare * 0.5)
            });
        }
        
        return matrix;
    }
    
    // Get all available discounts
    function getDiscountTypes() {
        return Object.values(DISCOUNT_TYPES);
    }
    
    // Get passenger types
    function getPassengerTypes() {
        return Object.values(PASSENGER_TYPES);
    }
    
    // Calculate round trip fare
    function calculateRoundTripFare(fromId, toId, options = {}) {
        const oneWay = calculateFareBetweenStations(fromId, toId, options);
        
        return {
            oneWay: oneWay,
            roundTrip: {
                ...oneWay,
                totalFare: oneWay.totalFare * 2,
                tripType: 'Round Trip'
            }
        };
    }
    
    // Format fare for display
    function formatFare(amount) {
        return `₹${amount}`;
    }
    
    // Get fare range text
    function getFareRangeText() {
        return `₹${FARE_SLABS[0].fare} - ₹${FARE_SLABS[FARE_SLABS.length - 1].fare}`;
    }
    
    // Validate fare
    function isValidFare(fare) {
        return fare >= FARE_SLABS[0].fare && fare <= FARE_SLABS[FARE_SLABS.length - 1].fare;
    }
    
    // Get estimated fare (quick estimate without full route calculation)
    function getEstimatedFare(stationCount) {
        // Approximate: 1.5 km per station on average
        const estimatedDistance = (stationCount - 1) * 1.5;
        return getBaseFare(estimatedDistance);
    }
    
    // Public API
    return {
        calculateFare,
        calculateFareBetweenStations,
        calculateRoundTripFare,
        getBaseFare,
        getFareMatrix,
        getDiscountTypes,
        getPassengerTypes,
        formatFare,
        getFareRangeText,
        isValidFare,
        getEstimatedFare,
        FARE_SLABS,
        DISCOUNT_TYPES,
        PASSENGER_TYPES
    };
})();

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetroFare;
}
