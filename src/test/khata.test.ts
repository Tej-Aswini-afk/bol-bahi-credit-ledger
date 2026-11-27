import { describe, it, expect } from "vitest";
import { parseVoice, balanceOf, sampleCustomers, sampleEntries } from "../lib/khata";
describe("khata", () => {
  it("balance = credit minus payments", () => expect(balanceOf(sampleEntries, "c1")).toBe(700));
  it("parses english credit", () => expect(parseVoice("Ramesh 500 credit", sampleCustomers)).toEqual({ amount: 500, customerId: "c1", type: "credit" }));
  it("parses hindi payment", () => expect(parseVoice("lakshmi ने 300 जमा किए", sampleCustomers).type).toBe("payment"));
  it("parses telugu payment", () => expect(parseVoice("suresh 200 కట్టాడు", sampleCustomers)).toEqual({ amount: 200, customerId: "c3", type: "payment" }));
});
