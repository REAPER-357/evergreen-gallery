package com.reaper357.evergreengallery;

import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.OpenableColumns;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "GalleryTools")
public class GalleryToolsPlugin extends Plugin {
    private Intent pending;

    @Override
    public void load() {
        checkIntent(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        checkIntent(intent);
    }

    private void checkIntent(Intent i) {
        if (i != null && Intent.ACTION_VIEW.equals(i.getAction()) && i.getData() != null) pending = i;
    }

    @PluginMethod
    public void hasAllFilesAccess(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", Build.VERSION.SDK_INT < Build.VERSION_CODES.R || Environment.isExternalStorageManager());
        call.resolve(r);
    }

    @PluginMethod
    public void requestAllFilesAccess(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception e) {
            Intent i = new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve();
    }

    // Returns the photo or video another app asked us to open (copied into our cache so the web view can load it).
    @PluginMethod
    public void getOpenIntent(PluginCall call) {
        JSObject r = new JSObject();
        Intent i = pending;
        pending = null;
        if (i == null) { call.resolve(r); return; }
        try {
            Uri u = i.getData();
            ContentResolver cr = getContext().getContentResolver();
            String mime = i.getType() != null ? i.getType() : cr.getType(u);
            String name = null;
            if ("content".equals(u.getScheme())) {
                try (Cursor c = cr.query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
                    if (c != null && c.moveToFirst()) name = c.getString(0);
                }
            }
            if (name == null) name = u.getLastPathSegment() != null ? u.getLastPathSegment() : "opened_file";
            name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
            File dir = new File(getContext().getCacheDir(), "open");
            dir.mkdirs();
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) f.delete();
            File out = new File(dir, name);
            try (InputStream in = cr.openInputStream(u); OutputStream os = new FileOutputStream(out)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            }
            r.put("path", out.getAbsolutePath());
            r.put("name", name);
            r.put("mime", mime == null ? "" : mime);
            r.put("size", out.length());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Could not open file: " + e.getMessage());
        }
    }
}
