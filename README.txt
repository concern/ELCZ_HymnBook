ELCZ HYMNS ANDROID PROJECT

This Android project packages the supplied Nziyo dzeEvangelical Lutheran Church PDF text as an offline searchable reading app.

Features: offline access, lyric/page search, section browsing, text-size controls, local favourites, Android WebView wrapper.

BUILD WITHOUT ANDROID STUDIO:
See BUILD-APK-WITHOUT-ANDROID-STUDIO.txt. A GitHub Actions workflow in .github/workflows/build-apk.yml compiles an installable debug APK in the cloud and publishes it as a downloadable workflow artifact.

BUILD LOCALLY:
Open this folder in Android Studio, allow Gradle sync, then choose Build > Build Bundle(s) / APK(s) > Build APK(s). The APK will be under app/build/outputs/apk/debug/app-debug.apk.

Source: user-provided Nziyo DzeELCZ.pdf. Text extraction preserves page breaks and line layout where available; some original scan/OCR artefacts may remain.
