import { describe, expect, it } from "vitest";
import { countdownAt, parseSeats, confirmationPayload } from "@/lib/invitation";
describe("Invitación personalizada", () => {
 it("acepta los tres cupos del enlace de Cecilia", () => expect(parseSeats("3")).toBe(3));
 it("rechaza cupos inválidos", () => {for (const value of ["-1", "abc", "0", "2.5"]) expect(parseSeats(value)).toBe(1);});
 it("cuenta hasta el 23 de diciembre a las 8:30 pm de Colombia", () => expect(countdownAt(new Date("2026-12-23T20:29:00-05:00").getTime())).toEqual([0, 0, 1, 0]));
 it("no muestra tiempo negativo tras la celebración", () => expect(countdownAt(new Date("2026-12-25T00:00:00Z").getTime())).toEqual([0, 0, 0, 0]));
 it("no permite confirmar más invitados que los cupos", () => expect(() => confirmationPayload("Cecilia", "Cecilia", true, 4, 3, "")).toThrow("Elige cuántas personas asistirán."));
 it("registra cero asistentes cuando declina", () => expect(confirmationPayload("Cecilia", "Cecilia", false, 3, 3, "").asistentes).toBe(0));
 it("requiere nombre y respuesta", () => {expect(() => confirmationPayload("", " ", true, 1, 1, "")).toThrow("Por favor escribe tu nombre."); expect(() => confirmationPayload("", "Cecilia", null, 1, 1, "")).toThrow("Cuéntanos si podrás asistir.");});
});
