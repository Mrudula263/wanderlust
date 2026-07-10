function isValidBookingDates(checkIn, checkOut) {
    return checkOut > checkIn;
}

describe("Booking date validation", () => {

    test("rejects check-out date equal to check-in date", () => {
        const checkIn = new Date("2026-06-05");
        const checkOut = new Date("2026-06-05");
        expect(isValidBookingDates(checkIn, checkOut)).toBe(false);
    });

    test("rejects check-out date before check-in date", () => {
        const checkIn = new Date("2026-06-10");
        const checkOut = new Date("2026-06-05");
        expect(isValidBookingDates(checkIn, checkOut)).toBe(false);
    });

    test("accepts valid date range", () => {
        const checkIn = new Date("2026-06-05");
        const checkOut = new Date("2026-06-10");
        expect(isValidBookingDates(checkIn, checkOut)).toBe(true);
    });

});