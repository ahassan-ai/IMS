# iOS Project Setup

The `mobile/ios/` directory is empty. You must generate the iOS native project on **macOS** using one of these methods:

## Prerequisites
- macOS with Xcode 16+
- CocoaPods (`sudo gem install cocoapods`)
- Node.js 22 LTS

## Option 1: Generate from scratch

```bash
cd mobile

# 1. Install dependencies
npm install

# 2. Generate iOS project
npx react-native init IMSAuditor --directory ios-temp --skip-install
cp -R ios-temp/ios/* ios/
rm -rf ios-temp

# 3. Install CocoaPods
cd ios
pod install
cd ..

# 4. Update app name, bundle identifier, etc. in ios/IMSAuditor/Info.plist
```

## Option 2: Manual creation

```bash
cd mobile
npm install
npx react-native eject  # If using RN 0.86+
cd ios && pod install
```

## Post-Setup

1. Open `ios/IMSAuditor.xcworkspace` in Xcode
2. Update Bundle Identifier (e.g., `com.yourcompany.ims-auditor`)
3. Configure signing team
4. Update `PROD_API_URL` in `src/api/client.ts` to your production backend URL

## Running

```bash
cd mobile
npx react-native run-ios
```
