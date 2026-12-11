# Add project specific ProGuard rules here.

# Keep all native methods and the classes they belong to
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep the JNI bridge classes and methods intact so C++ can safely call back into Kotlin/Java
-keep class com.appydroid.pocketgiz.** {
    public protected *;
}

# Keep Coroutines and JSON library components from being overly stripped
-keepnames class kotlinx.coroutines.** { *; }
-keep class org.json.** { *; }