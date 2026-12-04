import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(req) {
  try {
    const { playerId } = await req.json();
    if (!playerId) return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });

    let { data: player } = await supabase
      .from('players')
      .select('*')
      .eq('player_id', playerId)
      .single();

    if (!player) {
      const { data: created } = await supabase
        .from('players')
        .insert({ player_id: playerId, attempts: 1 })
        .select()
        .single();
      return NextResponse.json({ attempts: created.attempts });
    }

    if (player.last_ad_time) {
      const diff = (Date.now() - new Date(player.last_ad_time).getTime()) / 1000;
      if (diff < 10) {
        return NextResponse.json({ error: 'يرجى الانتظار قليلاً قبل طلب محاولة جديدة' }, { status: 429 });
      }
    }

    const updatedAttempts = player.attempts + 1;
    await supabase
      .from('players')
      .update({ attempts: updatedAttempts, last_ad_time: new Date().toISOString() })
      .eq('player_id', playerId);

    return NextResponse.json({ attempts: updatedAttempts });
  } catch (err) {
    return NextResponse.json({ error: 'خطأ في السيرفر' }, { status: 500 });
  }
}
