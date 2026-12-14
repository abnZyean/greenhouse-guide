package com.spaceverse.greenhouse;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Task reminders. The pages hand over a list of {at, title, body}; the phone wakes the app at the next
 * time in the list, shows what is due, and then waits for the one after it.
 */
final class Reminders {

    private static final String PREFS = "reminders";
    private static final String KEY_LIST = "list";
    private static final String KEY_SHOWN = "shownUntil";
    static final String CHANNEL = "tasks";

    private Reminders() {
    }

    static void createChannel(Context ctx) {
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, ctx.getString(R.string.channel_tasks), NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription(ctx.getString(R.string.channel_tasks_desc));
        nm.createNotificationChannel(ch);
    }

    static void save(Context ctx, String json) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        SharedPreferences.Editor e = p.edit().putString(KEY_LIST, json == null ? "[]" : json);
        // Anything already due when the list is saved has been seen in the app itself.
        e.putLong(KEY_SHOWN, Math.max(p.getLong(KEY_SHOWN, 0), System.currentTimeMillis()));
        e.apply();
    }

    private static JSONArray list(Context ctx) {
        try {
            return new JSONArray(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY_LIST, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    private static PendingIntent alarmIntent(Context ctx) {
        Intent i = new Intent(ctx, ReminderReceiver.class);
        return PendingIntent.getBroadcast(ctx, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Sets one alarm for the earliest reminder that has not been shown yet. */
    static void schedule(Context ctx) {
        AlarmManager am = ctx.getSystemService(AlarmManager.class);
        if (am == null) return;
        long shown = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong(KEY_SHOWN, 0);
        long next = Long.MAX_VALUE;
        JSONArray arr = list(ctx);
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            long at = o.optLong("at", 0);
            if (at > shown && at < next) next = at;
        }
        PendingIntent pi = alarmIntent(ctx);
        am.cancel(pi);
        if (next != Long.MAX_VALUE) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, Math.max(next, System.currentTimeMillis() + 1000), pi);
        }
    }

    /** Shows every reminder that became due since the last time, then schedules the next one. */
    static void fire(Context ctx) {
        createChannel(ctx);
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long shown = p.getLong(KEY_SHOWN, 0);
        long now = System.currentTimeMillis() + 60_000;
        JSONArray arr = list(ctx);
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        int count = 0;
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            long at = o.optLong("at", 0);
            if (at <= shown || at > now) continue;
            count++;
            if (nm != null && count <= 6) {
                Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                PendingIntent tap = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                String title = o.optString("title", ctx.getString(R.string.app_name));
                String body = o.optString("body", "");
                Notification n = new Notification.Builder(ctx, CHANNEL)
                        .setSmallIcon(R.drawable.ic_stat_leaf)
                        .setColor(ctx.getColor(R.color.sage))
                        .setContentTitle(title)
                        .setContentText(body)
                        .setStyle(new Notification.BigTextStyle().bigText(title + "\n" + body))
                        .setContentIntent(tap)
                        .setAutoCancel(true)
                        .build();
                try {
                    nm.notify((int) ((at / 1000 + i) % Integer.MAX_VALUE), n);
                } catch (SecurityException ignored) {
                    // Notifications are switched off for the app.
                }
            }
        }
        p.edit().putLong(KEY_SHOWN, System.currentTimeMillis() + 60_000).apply();
        schedule(ctx);
    }
}
