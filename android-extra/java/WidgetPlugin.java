package fr.repere.app;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {
    @PluginMethod
    public void refresh(PluginCall call) {
        String json = call.getString("json", "{}");
        Context context = getContext();
        context.getSharedPreferences("findys", Context.MODE_PRIVATE).edit().putString("widget", json).apply();
        FindysWidget.updateAll(context);
        call.resolve();
    }
}
