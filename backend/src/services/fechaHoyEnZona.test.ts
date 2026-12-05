import { describe, expect, it } from "vitest";
import { fechaHoyEnZona } from "./fechaHoyEnZona";

describe("fecha de hoy en la zona del salón", () => {
  it("da el día civil en formato YYYY-MM-DD", () => {
    expect(fechaHoyEnZona("Europe/Madrid", new Date("2027-01-12T10:00:00Z"))).toBe("2027-01-12");
  });

  it("pasada la medianoche en Madrid ya es el día siguiente aunque en UTC no", () => {
    expect(fechaHoyEnZona("Europe/Madrid", new Date("2027-01-12T23:30:00Z"))).toBe("2027-01-13");
    expect(fechaHoyEnZona("America/Mexico_City", new Date("2027-01-12T03:00:00Z"))).toBe("2027-01-11");
  });
});
