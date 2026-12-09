import XCTest
import CoreGraphics
import SwiftUI
@testable import SlaticoIcons
import SlaticoIconsExample

#if canImport(UIKit) && !os(watchOS)
import UIKit
#endif

#if canImport(AppKit) && !targetEnvironment(macCatalyst)
import AppKit
#endif

final class SlaticoIconsTests: XCTestCase {
    /// Icons the README, website, and consumer examples refer to by name; all must exist.
    private static let spotCheckNames: [String] = [
        "anchor",
        "archive",
        "arrow-down",
        "bell",
        "bookmark",
        "heart",
        "home",
        "search",
        "shield",
        "slack-logo",
        "user",
        "wallet",
    ]

    func testExactIconFamilyCountAndNames() {
        XCTAssertEqual(SlaticoIconName.allCases.count, 1798, "Slatico must have exactly 1,798 icon families")
        XCTAssertEqual(SlaticoVectorCatalog.familyCount, 1798)

        let actualKebabNames = SlaticoIconName.allCases.map(\.rawValue)
        XCTAssertEqual(actualKebabNames, actualKebabNames.sorted(), "Icon names must be in alphabetical order")
        XCTAssertEqual(Set(actualKebabNames).count, actualKebabNames.count, "Icon names must be unique")

        for name in Self.spotCheckNames {
            let resolved = SlaticoIconName(slug: name)
            XCTAssertNotNil(resolved, "Failed to look up SlaticoIconName(slug: \(name))")
            XCTAssertEqual(resolved?.slug, name)
            XCTAssertEqual(resolved?.id, name)
        }
    }

    func testNoRemovedDemoIconsExist() {
        let removedDemoIcons = ["cube", "sparkles", "sparkle", "magnifying-glass", "house", "shield-check"]
        for demo in removedDemoIcons {
            XCTAssertNil(SlaticoIconName(slug: demo), "Demo icon \(demo) must not exist in SlaticoIconName")
        }
    }

    func testAllSevenOfficialStylesExist() {
        XCTAssertEqual(SlaticoStyle.allCases.count, 7)
        XCTAssertEqual(SlaticoVectorCatalog.styleCount, 7)
        XCTAssertEqual(
            SlaticoStyle.allCases.map(\.rawValue),
            ["thin", "light", "regular", "bold", "fill", "duotone", "color"]
        )

        XCTAssertTrue(SlaticoStyle.thin.isMonochrome)
        XCTAssertTrue(SlaticoStyle.light.isMonochrome)
        XCTAssertTrue(SlaticoStyle.regular.isMonochrome)
        XCTAssertTrue(SlaticoStyle.bold.isMonochrome)
        XCTAssertTrue(SlaticoStyle.fill.isMonochrome)
        XCTAssertFalse(SlaticoStyle.duotone.isMonochrome)
        XCTAssertFalse(SlaticoStyle.color.isMonochrome)
    }

    func testAllVectorCatalogEntriesAndCGPathsAreValid() {
        XCTAssertEqual(SlaticoVectorCatalog.totalVariants, 12586)

        var verifiedCount = 0
        for icon in SlaticoIconName.allCases {
            for style in SlaticoStyle.allCases {
                let spec = SlaticoVectorCatalog.spec(for: icon, style: style)
                XCTAssertEqual(spec.name, icon)
                XCTAssertEqual(spec.style, style)
                XCTAssertEqual(spec.viewBoxSize, CGSize(width: 24, height: 24))
                XCTAssertFalse(spec.layers.isEmpty, "Layers for \(icon.rawValue)/\(style.rawValue) must not be empty")

                for (index, layer) in spec.layers.enumerated() {
                    XCTAssertFalse(
                        layer.pathData.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
                        "Empty pathData in \(icon.rawValue)/\(style.rawValue) layer \(index)"
                    )
                    let cgPath = layer.cgPath
                    XCTAssertFalse(
                        cgPath.isEmpty,
                        "Parsed CGPath is empty for \(icon.rawValue)/\(style.rawValue) layer \(index)"
                    )
                    let bounds = cgPath.boundingBoxOfPath
                    XCTAssertFalse(bounds.isNull, "Bounding box is null for \(icon.rawValue)/\(style.rawValue)")
                    XCTAssertGreaterThanOrEqual(bounds.minX, -1.0)
                    XCTAssertGreaterThanOrEqual(bounds.minY, -1.0)
                    XCTAssertLessThanOrEqual(bounds.maxX, 25.0)
                    XCTAssertLessThanOrEqual(bounds.maxY, 25.0)
                }

                verifiedCount += 1
            }
        }

        XCTAssertEqual(verifiedCount, 12586)
    }

    func testDuotoneAndColorLayerRoles() {
        var secondaryDuotoneIconCount = 0

        for icon in SlaticoIconName.allCases {
            let duotoneSpec = SlaticoVectorCatalog.spec(for: icon, style: .duotone)
            let hasSecondary = duotoneSpec.layers.contains { layer in
                if case .secondary = layer.role { return true }
                return false
            }
            let hasPrimary = duotoneSpec.layers.contains { layer in
                if case .primary = layer.role { return true }
                return false
            }
            XCTAssertTrue(hasPrimary, "Duotone \(icon.rawValue) must contain at least one .primary structural layer")
            // Single-tone Duotone icons (no translucent layer) are valid; a secondary layer exists
            // exactly when the bundled SVG carries an opacity.
            let svg = SlaticoResources.svgString(for: icon, style: .duotone) ?? ""
            XCTAssertEqual(
                hasSecondary,
                svg.contains("opacity"),
                "Duotone \(icon.rawValue) secondary layer must match the SVG opacity"
            )
            if hasSecondary { secondaryDuotoneIconCount += 1 }

            let colorSpec = SlaticoVectorCatalog.spec(for: icon, style: .color)
            for layer in colorSpec.layers {
                if case .fixedColor = layer.role {
                    // Expected fixed sRGB color for Color style
                } else {
                    XCTFail("Color asset \(icon.rawValue) layer must use .fixedColor role")
                }
            }
        }

        XCTAssertEqual(secondaryDuotoneIconCount, 1575)
    }

    func testAllBundledSVGResourcesLoadFromBundleModule() {
        var loadedCount = 0
        for icon in SlaticoIconName.allCases {
            for style in SlaticoStyle.allCases {
                let relativePath = icon.resourceSubpath(for: style)
                XCTAssertEqual(relativePath, "svg/\(style.rawValue)/\(icon.rawValue).svg")

                guard let url = SlaticoResources.svgURL(for: icon, style: style) else {
                    XCTFail("Missing bundled SVG URL for \(icon.rawValue) (\(style.rawValue))")
                    continue
                }
                XCTAssertTrue(FileManager.default.fileExists(atPath: url.path))

                guard let svgString = SlaticoResources.svgString(for: icon, style: style) else {
                    XCTFail("Failed to read UTF-8 SVG content for \(icon.rawValue) (\(style.rawValue))")
                    continue
                }
                XCTAssertTrue(svgString.contains("<svg"), "Invalid SVG content for \(icon.rawValue)/\(style.rawValue)")
                XCTAssertTrue(svgString.contains("viewBox=\"0 0 24 24\""), "SVG must preserve 24x24 viewBox")
                loadedCount += 1
            }
        }
        XCTAssertEqual(loadedCount, 12586)
    }

    func testCoreGraphicsRenderingProducesNonEmptyImages() {
        for style in SlaticoStyle.allCases {
            let cgImage = SlaticoCoreGraphicsRenderer.cgImage(
                for: .wallet,
                style: style,
                size: 32,
                secondaryOpacity: 0.25,
                scale: 2.0
            )
            XCTAssertNotNil(cgImage, "Failed to render CGImage for wallet (\(style.rawValue))")
            XCTAssertEqual(cgImage?.width, 64)
            XCTAssertEqual(cgImage?.height, 64)
        }
    }

    func testSwiftUIIconAndShowcaseInitialization() {
        let monochromeIcon = SlaticoIcon(.home, style: .regular, size: 24, color: .blue)
        XCTAssertEqual(monochromeIcon.name, .home)
        XCTAssertEqual(monochromeIcon.style, .regular)
        XCTAssertEqual(monochromeIcon.size, 24)
        XCTAssertNil(monochromeIcon.accessibilityLabel)

        let duotoneIcon = SlaticoIcon(
            .bell,
            style: .duotone,
            size: 32,
            color: .primary,
            secondaryColor: .orange,
            secondaryOpacity: 0.3,
            accessibilityLabel: "Notifications"
        )
        XCTAssertEqual(duotoneIcon.name, .bell)
        XCTAssertEqual(duotoneIcon.style, .duotone)
        XCTAssertEqual(duotoneIcon.size, 32)
        XCTAssertNotNil(duotoneIcon.accessibilityLabel)

        let colorIcon = SlaticoIcon(.shield, style: .color, size: 28)
        XCTAssertEqual(colorIcon.name, .shield)
        XCTAssertEqual(colorIcon.style, .color)

        let showcase = SlaticoShowcaseView()
        XCTAssertNotNil(showcase)
    }

    #if canImport(UIKit) && !os(watchOS)
    func testUIKitRenderingAcrossStyles() {
        for style in SlaticoStyle.allCases {
            let image = UIImage.slatico(
                .home,
                style: style,
                size: 24,
                color: style == .color ? nil : .systemBlue,
                secondaryColor: .systemOrange,
                scale: 2.0
            )
            XCTAssertEqual(image.size.width, 24, accuracy: 0.01)
            XCTAssertEqual(image.size.height, 24, accuracy: 0.01)
            XCTAssertNotNil(image.cgImage)
        }
    }
    #endif

    #if canImport(AppKit) && !targetEnvironment(macCatalyst)
    func testAppKitRenderingAcrossStyles() {
        for style in SlaticoStyle.allCases {
            let image = NSImage.slatico(
                .home,
                style: style,
                size: 24,
                color: style == .color ? nil : .systemBlue,
                secondaryColor: .systemOrange
            )
            XCTAssertEqual(image.size.width, 24, accuracy: 0.01)
            XCTAssertEqual(image.size.height, 24, accuracy: 0.01)
            var proposedRect = CGRect(x: 0, y: 0, width: 24, height: 24)
            XCTAssertNotNil(image.cgImage(forProposedRect: &proposedRect, context: nil, hints: nil))
        }
    }
    #endif
}
