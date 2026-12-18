package com.spaceverse.greenhouse;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The alarm for the next due task. */
public class ReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Reminders.fire(context);
    }
}
