function datesOverlap(existingCheckIn, existingCheckOut, newCheckIn, newCheckOut) {
    return existingCheckIn < newCheckOut && existingCheckOut > newCheckIn;
}

describe("Booking date overlap logic", () => {

    test("detects overlapping dates when new booking starts during existing booking", () => {
        const existingCheckIn = new Date("2026-06-05");
        const existingCheckOut = new Date("2026-06-10");
        const newCheckIn = new Date("2026-06-08");
        const newCheckOut = new Date("2026-06-12");

        expect(datesOverlap(existingCheckIn, existingCheckOut, newCheckIn, newCheckOut)).toBe(true);
    });

    test("allows back-to-back bookings (new check-in same day as existing check-out)", () => {
        const existingCheckIn = new Date("2026-06-05");
        const existingCheckOut = new Date("2026-06-10");
        const newCheckIn = new Date("2026-06-10");
        const newCheckOut = new Date("2026-06-15");

        expect(datesOverlap(existingCheckIn, existingCheckOut, newCheckIn, newCheckOut)).toBe(false);
    });

    test("allows completely separate date ranges", () => {
        const existingCheckIn = new Date("2026-06-05");
        const existingCheckOut = new Date("2026-06-10");
        const newCheckIn = new Date("2026-07-01");
        const newCheckOut = new Date("2026-07-05");

        expect(datesOverlap(existingCheckIn, existingCheckOut, newCheckIn, newCheckOut)).toBe(false);
    });

    test("detects overlap when new booking completely surrounds existing booking", () => {
        const existingCheckIn = new Date("2026-06-05");
        const existingCheckOut = new Date("2026-06-10");
        const newCheckIn = new Date("2026-06-01");
        const newCheckOut = new Date("2026-06-15");

        expect(datesOverlap(existingCheckIn, existingCheckOut, newCheckIn, newCheckOut)).toBe(true);
    });

});