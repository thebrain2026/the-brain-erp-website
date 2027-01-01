"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWriter, viewerLabel } from "@/lib/auth";
import { createInward, createSale, currentRate, recordPayment, releaseLot, withActor } from "@/lib/ops";
import {
  adjustStock,
  cancelInward,
  cancelPayment,
  cancelSale,
  createOpeningStock,
  formText,
  saveCustomer,
  saveGodown,
  saveGrade,
  saveRate,
  saveSettings,
  saveStaff,
  saveSupplier,
  transferLot,
} from "@/lib/ops-admin";
import { todayIso } from "@/lib/format";

function refresh() {
  revalidatePath("/", "layout");
}

function fail(error: unknown, fallback: string, path: string): never {
  if (typeof error === "object" && error && "digest" in error && String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")) {
    throw error;
  }
  const message = error instanceof Error ? error.message : fallback;
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function inwardAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const gradeId = Number(formData.get("gradeId"));
    const date = String(formData.get("inwardDate") || todayIso());
    const rate = Number(formData.get("ratePerQtl") || (await currentRate(gradeId, "purchase", date)));
    const result = await withActor(viewerLabel(viewer), () => createInward({
      inwardDate: date,
      supplierId: Number(formData.get("supplierId")),
      vehicleNo: String(formData.get("vehicleNo") || ""),
      driverName: String(formData.get("driverName") || ""),
      godownId: Number(formData.get("godownId")),
      gradeId,
      bags: Number(formData.get("bags")),
      bagWeightKg: Number(formData.get("bagWeightKg") || 50),
      moisturePct: Number(formData.get("moisturePct")),
      foreignMatterPct: Number(formData.get("foreignMatterPct") || 1.2),
      brokenPct: Number(formData.get("brokenPct") || 1.5),
      weevil: formData.get("weevil") === "on",
      ratePerQtl: rate,
      notes: String(formData.get("notes") || ""),
      weighbridgeGrossKg: Number(formData.get("weighbridgeGrossKg") || 0) || undefined,
      weighbridgeTareKg: Number(formData.get("weighbridgeTareKg") || 0) || undefined,
    }));
    refresh();
    redirect(`/inward?ok=${encodeURIComponent(`${result.grnNo} saved. Lot ${result.lotNo} is ${result.result}.`)}`);
  } catch (error) {
    fail(error, "Could not save inward.", "/inward/new");
  }
}

export async function saleAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const lotIds = formData.getAll("lotId").map(Number);
    const bags = formData.getAll("bags").map(Number);
    const rates = formData.getAll("ratePerQtl").map(Number);
    const lines = lotIds
      .map((lotId, i) => ({ lotId, bags: bags[i], ratePerQtl: rates[i] }))
      .filter((line) => line.lotId && line.bags > 0);
    const result = await withActor(viewerLabel(viewer), () => createSale({
      saleDate: String(formData.get("saleDate") || todayIso()),
      customerId: Number(formData.get("customerId")),
      vehicleNo: String(formData.get("vehicleNo") || ""),
      notes: String(formData.get("notes") || ""),
      lines,
    }));
    refresh();
    redirect(`/invoices/${result.invoiceId}?ok=${encodeURIComponent(`${result.saleNo} posted. Invoice ${result.invoiceNo} raised.`)}`);
  } catch (error) {
    fail(error, "Could not save sale.", "/sales/new");
  }
}

export async function paymentAction(formData: FormData) {
  try {
    const viewer = await requireWriter("accounts");
    const partyType = String(formData.get("partyType")) === "supplier" ? "supplier" : "customer";
    const result = await withActor(viewerLabel(viewer), () => recordPayment({
      paymentDate: String(formData.get("paymentDate") || todayIso()),
      partyType,
      customerId: Number(formData.get("customerId") || 0) || undefined,
      supplierId: Number(formData.get("supplierId") || 0) || undefined,
      invoiceId: Number(formData.get("invoiceId") || 0) || undefined,
      inwardId: Number(formData.get("inwardId") || 0) || undefined,
      amount: Number(formData.get("amount")),
      mode: String(formData.get("mode") || "neft"),
      reference: String(formData.get("reference") || ""),
      notes: String(formData.get("notes") || ""),
    }));
    refresh();
    redirect(`/payments?ok=${encodeURIComponent(`${result.paymentNo} recorded.`)}`);
  } catch (error) {
    fail(error, "Could not save payment.", "/payments/new");
  }
}

export async function releaseLotAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const lotNo = await withActor(viewerLabel(viewer), () =>
      releaseLot(
        Number(formData.get("lotId")),
        String(formData.get("remarks") || ""),
        Number(formData.get("moisturePct") || 0) || undefined,
        Number(formData.get("foreignMatterPct") || 0) || undefined,
        Number(formData.get("brokenPct") || 0) || undefined,
      ),
    );
    refresh();
    redirect(`/quality?ok=${encodeURIComponent(`${lotNo} released to available stock.`)}`);
  } catch (error) {
    fail(error, "Could not release lot.", "/quality");
  }
}

export async function settingsAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    await withActor(viewerLabel(viewer), () => saveSettings({
      legalName: formText(formData, "legalName"),
      tradeName: formText(formData, "tradeName"),
      address: formText(formData, "address"),
      city: formText(formData, "city"),
      state: formText(formData, "state"),
      pincode: formText(formData, "pincode"),
      phone: formText(formData, "phone"),
      email: formText(formData, "email"),
      gstin: formText(formData, "gstin"),
      pan: formText(formData, "pan"),
      invoicePrefix: formText(formData, "invoicePrefix"),
      grnPrefix: formText(formData, "grnPrefix"),
      salePrefix: formText(formData, "salePrefix"),
      receiptPrefix: formText(formData, "receiptPrefix"),
      paymentPrefix: formText(formData, "paymentPrefix"),
      gstRate: formText(formData, "gstRate"),
      bagWeightKg: formText(formData, "bagWeightKg"),
      lowStockKg: formText(formData, "lowStockKg"),
      creditDays: formText(formData, "creditDays"),
      hsn: formText(formData, "hsn"),
      placeOfSupply: formText(formData, "placeOfSupply"),
      bankName: formText(formData, "bankName"),
      bankAccount: formText(formData, "bankAccount"),
      ifsc: formText(formData, "ifsc"),
    }));
    refresh();
    redirect("/settings?ok=" + encodeURIComponent("Company settings saved."));
  } catch (error) {
    fail(error, "Could not save settings.", "/settings");
  }
}

export async function customerAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    const id = Number(formData.get("id") || 0) || undefined;
    await withActor(viewerLabel(viewer), () => saveCustomer({
      id,
      code: formText(formData, "code"),
      name: formText(formData, "name"),
      phone: formText(formData, "phone"),
      gstin: formText(formData, "gstin"),
      address: formText(formData, "address"),
      city: formText(formData, "city"),
      creditLimit: Number(formData.get("creditLimit") || 0),
      creditDays: formText(formData, "creditDays") ? Number(formData.get("creditDays")) : null,
      openingBalance: Number(formData.get("openingBalance") || 0),
      active: formData.get("active") === "on",
    }));
    refresh();
    redirect("/customers?ok=" + encodeURIComponent("Customer saved."));
  } catch (error) {
    fail(error, "Could not save customer.", "/customers");
  }
}

export async function supplierAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    const id = Number(formData.get("id") || 0) || undefined;
    await withActor(viewerLabel(viewer), () => saveSupplier({
      id,
      code: formText(formData, "code"),
      name: formText(formData, "name"),
      phone: formText(formData, "phone"),
      gstin: formText(formData, "gstin"),
      address: formText(formData, "address"),
      city: formText(formData, "city"),
      openingBalance: Number(formData.get("openingBalance") || 0),
      active: formData.get("active") === "on",
    }));
    refresh();
    redirect("/suppliers?ok=" + encodeURIComponent("Supplier saved."));
  } catch (error) {
    fail(error, "Could not save supplier.", "/suppliers");
  }
}

export async function gradeAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    const id = Number(formData.get("id") || 0) || undefined;
    await withActor(viewerLabel(viewer), () => saveGrade({
      id,
      code: formText(formData, "code"),
      name: formText(formData, "name"),
      description: formText(formData, "description"),
      maxMoisture: Number(formData.get("maxMoisture")),
      maxForeignMatter: Number(formData.get("maxForeignMatter")),
      active: formData.get("active") === "on",
    }));
    refresh();
    redirect("/grades?ok=" + encodeURIComponent("Grade saved."));
  } catch (error) {
    fail(error, "Could not save grade.", "/grades");
  }
}

export async function godownAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    const id = Number(formData.get("id") || 0) || undefined;
    await withActor(viewerLabel(viewer), () => saveGodown({
      id,
      code: formText(formData, "code"),
      name: formText(formData, "name"),
      location: formText(formData, "location"),
      capacityKg: Number(formData.get("capacityKg")),
      active: formData.get("active") === "on",
    }));
    refresh();
    redirect("/godowns?ok=" + encodeURIComponent("Godown saved."));
  } catch (error) {
    fail(error, "Could not save godown.", "/godowns");
  }
}

export async function rateAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    await withActor(viewerLabel(viewer), () => saveRate({
      gradeId: Number(formData.get("gradeId")),
      kind: formText(formData, "kind") === "purchase" ? "purchase" : "sale",
      ratePerQtl: Number(formData.get("ratePerQtl")),
      effectiveFrom: formText(formData, "effectiveFrom") || todayIso(),
    }));
    refresh();
    redirect("/rates?ok=" + encodeURIComponent("Rate saved."));
  } catch (error) {
    fail(error, "Could not save rate.", "/rates");
  }
}

export async function staffAction(formData: FormData) {
  try {
    const viewer = await requireWriter("masters");
    const id = Number(formData.get("id") || 0) || undefined;
    await withActor(viewerLabel(viewer), () => saveStaff({
      id,
      name: formText(formData, "name"),
      role: formText(formData, "role"),
      phone: formText(formData, "phone"),
      email: formText(formData, "email"),
      active: formData.get("active") === "on",
    }));
    refresh();
    redirect("/staff?ok=" + encodeURIComponent("Staff saved."));
  } catch (error) {
    fail(error, "Could not save staff.", "/staff");
  }
}

export async function openingAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const lotNo = await withActor(viewerLabel(viewer), () => createOpeningStock({
      receivedOn: formText(formData, "receivedOn") || todayIso(),
      godownId: Number(formData.get("godownId")),
      gradeId: Number(formData.get("gradeId")),
      supplierId: Number(formData.get("supplierId") || 0) || undefined,
      bags: Number(formData.get("bags")),
      bagWeightKg: Number(formData.get("bagWeightKg") || 50),
      moisturePct: Number(formData.get("moisturePct") || 13),
      notes: formText(formData, "notes"),
    }));
    refresh();
    redirect("/stock?ok=" + encodeURIComponent(`Opening lot ${lotNo} added.`));
  } catch (error) {
    fail(error, "Could not save opening stock.", "/stock/opening");
  }
}

export async function transferAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const result = await withActor(viewerLabel(viewer), () => transferLot({
      transferDate: formText(formData, "transferDate") || todayIso(),
      lotId: Number(formData.get("lotId")),
      toGodownId: Number(formData.get("toGodownId")),
      bags: Number(formData.get("bags")),
      notes: formText(formData, "notes"),
    }));
    refresh();
    redirect("/stock?ok=" + encodeURIComponent(`${result.transferNo} moved stock to ${result.destLotNo}.`));
  } catch (error) {
    fail(error, "Could not transfer stock.", "/stock/transfer");
  }
}

export async function adjustAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const adjustNo = await withActor(viewerLabel(viewer), () => adjustStock({
      adjustDate: formText(formData, "adjustDate") || todayIso(),
      lotId: Number(formData.get("lotId")),
      bagsDelta: Number(formData.get("bagsDelta") || 0),
      kgDelta: Number(formData.get("kgDelta") || 0),
      reason: formText(formData, "reason"),
    }));
    refresh();
    redirect("/stock?ok=" + encodeURIComponent(`${adjustNo} posted.`));
  } catch (error) {
    fail(error, "Could not adjust stock.", "/stock/adjust");
  }
}

export async function cancelInwardAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const grnNo = await withActor(viewerLabel(viewer), () => cancelInward(Number(formData.get("id"))));
    refresh();
    redirect("/inward?ok=" + encodeURIComponent(`${grnNo} cancelled.`));
  } catch (error) {
    fail(error, "Could not cancel GRN.", "/inward");
  }
}

export async function cancelSaleAction(formData: FormData) {
  try {
    const viewer = await requireWriter("stock");
    const saleNo = await withActor(viewerLabel(viewer), () => cancelSale(Number(formData.get("id"))));
    refresh();
    redirect("/sales?ok=" + encodeURIComponent(`${saleNo} cancelled and stock restored.`));
  } catch (error) {
    fail(error, "Could not cancel sale.", "/sales");
  }
}

export async function cancelPaymentAction(formData: FormData) {
  try {
    const viewer = await requireWriter("accounts");
    const paymentNo = await withActor(viewerLabel(viewer), () => cancelPayment(Number(formData.get("id"))));
    refresh();
    redirect("/payments?ok=" + encodeURIComponent(`${paymentNo} cancelled.`));
  } catch (error) {
    fail(error, "Could not cancel payment.", "/payments");
  }
}
