import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerPhone, customerNotes, items } = body;

    if (!customerName || !customerPhone || !items || !Array.isArray(items)) {
      return NextResponse.json({ error: "البيانات غير مكتملة" }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    const { data, error } = await admin.rpc("create_order_with_items", {
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_customer_notes: customerNotes,
      p_items: items,
    });

    if (error) throw error;

    if (!data.success) {
      return NextResponse.json(data, { status: 422 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Order creation API error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة الطلب" },
      { status: 500 }
    );
  }
}
