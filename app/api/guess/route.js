import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(req) {
  try {
    const { playerId, code } = await req.json();
    if (!playerId || !code) {
      return NextResponse.json({ error: 'بيانات ناقصة' }, { status: 400 });
    }

    const { data: vault } = await supabase
      .from('vault_config')
      .select('*')
      .eq('id', 1)
      .single();

    if (vault?.is_solved) {
      return NextResponse.json({ solvedAlready: true, message: 'تم فتح الخزنة بالفعل من قبل فائز!' });
    }

    let { data: player } = await supabase
      .from('players')
      .select('*')
      .eq('player_id', playerId)
      .single();

    if (!player) {
      const { data: newPlayer } = await supabase
        .from('players')
        .insert({ player_id: playerId, attempts: 1 })
        .select()
        .single();
      player = newPlayer;
    }

    if (player.attempts <= 0) {
      return NextResponse.json({ noAttempts: true, attempts: 0, message: 'لا توجد محاولات! شاهد إعلاناً للشحن.' });
    }

    const newAttempts = player.attempts - 1;
    await supabase
      .from('players')
      .update({ attempts: newAttempts })
      .eq('player_id', playerId);

    if (String(code).trim() === String(vault.secret_code).trim()) {
      const winToken = 'WIN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      await supabase
        .from('vault_config')
        .update({ is_solved: true, winner_token: winToken })
        .eq('id', 1);

      return NextResponse.json({
        success: true,
        winToken,
        contactInfo: vault.contact_info,
        attempts: newAttempts
      });
    }

    return NextResponse.json({
      success: false,
      attempts: newAttempts,
      message: 'الرمز خاطئ! الخزنة ما زالت مغلقة.'
    });
  } catch (err) {
    return NextResponse.json({ error: 'حدث خطأ في السيرفر' }, { status: 500 });
  }
}
