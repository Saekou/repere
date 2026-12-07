package fr.repere.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

public class FindysWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, FindysWidget.class));
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    static RemoteViews build(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_findys);
        SharedPreferences prefs = context.getSharedPreferences("findys", Context.MODE_PRIVATE);
        String places = "–", wishes = "–", next = "";
        try {
            JSONObject o = new JSONObject(prefs.getString("widget", "{}"));
            if (o.has("places")) places = String.valueOf(o.getInt("places"));
            if (o.has("wishes")) wishes = String.valueOf(o.getInt("wishes"));
            JSONArray arr = o.optJSONArray("next");
            if (arr != null) {
                StringBuilder sb = new StringBuilder();
                for (int i = 0; i < arr.length(); i++) {
                    if (i > 0) sb.append("\n");
                    sb.append("♥ ").append(arr.getString(i));
                }
                next = sb.toString();
            }
        } catch (Exception ignored) { }
        views.setTextViewText(R.id.w_places, places);
        views.setTextViewText(R.id.w_wishes, wishes);
        views.setTextViewText(R.id.w_next, next);
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            PendingIntent pi = PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.w_root, pi);
        }
        return views;
    }
}
