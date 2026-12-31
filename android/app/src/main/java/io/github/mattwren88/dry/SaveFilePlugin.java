package io.github.mattwren88.dry;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Opens Android's own "Save to" screen, so no storage permission is needed. */
@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("filename"));
        startActivityForResult(call, intent, "write");
    }

    @ActivityCallback
    private void write(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        boolean chosen = result.getResultCode() == Activity.RESULT_OK && data != null;
        if (chosen) {
            Uri uri = data.getData();
            // "wt" clears the file first, in case a longer one is being replaced.
            try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
            } catch (IOException | RuntimeException error) {
                call.reject("The file couldn't be written", error);
                return;
            }
        }
        call.resolve(new JSObject().put("saved", chosen));
    }
}
