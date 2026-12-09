// Deprecated since Flutter 3.50 in favor of material_ui, which requires
// Flutter 3.47+. Kept while this package still supports older releases.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:slatico_icons/slatico_icons.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('Slatico Catalog & Monochrome IconData Verification', () {
    test(
      'contains all 1798 icon families and 8990 monochrome IconData entries',
      () {
        expect(SlaticoIconName.values.length, 1798);
        expect(SlaticoIcons.familyCount, 1798);
        expect(SlaticoIcons.monochromeGlyphCount, 8990);
        expect(SlaticoIcons.allMonochrome.length, 8990);

        expect(SlaticoIcons.thinIcons.length, 1798);
        expect(SlaticoIcons.lightIcons.length, 1798);
        expect(SlaticoIcons.regularIcons.length, 1798);
        expect(SlaticoIcons.boldIcons.length, 1798);
        expect(SlaticoIcons.fillIcons.length, 1798);
      },
    );

    test(
      'maintains exact Unicode PUA codepoints and fontPackage matching @slatico/font',
      () {
        expect(SlaticoIcons.bellRegular.codePoint, 0xe096);
        expect(SlaticoIcons.homeRegular.codePoint, 0xe33b);
        expect(SlaticoIcons.userFill.codePoint, 0xe67c);
        expect(SlaticoIcons.walletBold.codePoint, 0xe6c1);
        expect(SlaticoIcons.arrowDownRegular.codePoint, 0xe049);
        expect(SlaticoIcons.arrowUpRegular.codePoint, 0xe057);
        expect(SlaticoIcons.arrowUpLeftRegular.codePoint, 0xe058);
        expect(SlaticoIcons.arrowUpRightRegular.codePoint, 0xe059);

        expect(SlaticoIcons.homeThin.fontFamily, 'Slatico Thin');
        expect(SlaticoIcons.homeLight.fontFamily, 'Slatico Light');
        expect(SlaticoIcons.homeRegular.fontFamily, 'Slatico Regular');
        expect(SlaticoIcons.homeBold.fontFamily, 'Slatico Bold');
        expect(SlaticoIcons.homeFill.fontFamily, 'Slatico Fill');

        for (final iconData in SlaticoIcons.allMonochrome.values) {
          expect(iconData.fontPackage, 'slatico_icons');
          expect(iconData.codePoint, inInclusiveRange(0xe001, 0xe706));
        }
      },
    );

    test('excludes demo icons from SlaticoIconName and SlaticoIcons', () {
      expect(SlaticoIconName.tryFromKebab('cube'), isNull);
      expect(SlaticoIconName.tryFromKebab('sparkle'), isNull);
      expect(SlaticoIcons.allMonochrome.containsKey('cube-regular'), isFalse);
      expect(
        SlaticoIcons.allMonochrome.containsKey('sparkle-regular'),
        isFalse,
      );
    });

    test(
      'throws ArgumentError when requesting monochrome IconData for Duotone or Color',
      () {
        expect(
          () =>
              SlaticoIcons.forIcon(SlaticoIconName.home, SlaticoStyle.duotone),
          throwsArgumentError,
        );
        expect(
          () => SlaticoIcons.forIcon(SlaticoIconName.home, SlaticoStyle.color),
          throwsArgumentError,
        );
      },
    );

    test(
      'resolves Duotone and Color SVG markup with custom primary and secondary colors',
      () {
        final String svg = resolveDuotoneSvgMarkup(
          name: SlaticoIconName.home,
          primaryColor: const Color(0xFF111827),
          secondaryColor: const Color(0xFF3B82F6),
          secondaryOpacity: 0.35,
        );
        expect(svg, contains('#111827'));
        expect(svg, contains('#3B82F6'));
        expect(svg, contains('0.35'));
        expect(svg, isNot(contains('var(--slatico')));

        final String defaultColorSvg = resolveColorSvgMarkup(
          name: SlaticoIconName.bell,
        );
        expect(defaultColorSvg, contains('#FF6040'));
        expect(defaultColorSvg, contains('#000000'));

        final String customColorSvg = resolveColorSvgMarkup(
          name: SlaticoIconName.bell,
          primaryColor: const Color(0xFF2563EB),
          secondaryColor: const Color(0xFF059669),
        );
        expect(customColorSvg, contains('#2563EB'));
        expect(customColorSvg, contains('#059669'));
      },
    );

    test(
      'loads all 5 TTF font files and every Duotone & Color SVG asset via Flutter rootBundle',
      () async {
        const List<String> fontFiles = <String>[
          'packages/slatico_icons/assets/fonts/slatico-thin.ttf',
          'packages/slatico_icons/assets/fonts/slatico-light.ttf',
          'packages/slatico_icons/assets/fonts/slatico-regular.ttf',
          'packages/slatico_icons/assets/fonts/slatico-bold.ttf',
          'packages/slatico_icons/assets/fonts/slatico-fill.ttf',
        ];

        for (final fontAsset in fontFiles) {
          final ByteData data = await rootBundle.load(fontAsset);
          expect(data.lengthInBytes, greaterThan(2000));
        }

        for (final icon in SlaticoIconName.values) {
          final String duotoneSvg = await rootBundle.loadString(
            icon.duotonePackageAssetPath,
          );
          final String colorSvg = await rootBundle.loadString(
            icon.colorPackageAssetPath,
          );

          expect(duotoneSvg, contains('viewBox="0 0 24 24"'));
          expect(duotoneSvg, isNot(contains('var(--slatico')));
          expect(colorSvg, contains('viewBox="0 0 24 24"'));
          expect(colorSvg, contains('#FF6040'));
        }
      },
    );
  });

  group('SlaticoIcon Widget & SlaticoIconTheme Verification', () {
    testWidgets('renders monochrome, duotone, and color styles cleanly', (
      tester,
    ) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SlaticoIconTheme(
              data: SlaticoIconThemeData(
                size: 26,
                color: Color(0xFF1E293B),
                secondaryColor: Color(0xFF6366F1),
                secondaryOpacity: 0.3,
              ),
              child: Column(
                children: [
                  Icon(SlaticoIcons.homeRegular, size: 24, color: Colors.blue),
                  SlaticoIcon(
                    name: SlaticoIconName.bell,
                    style: SlaticoStyle.bold,
                    size: 28,
                    color: Colors.indigo,
                  ),
                  SlaticoIcon(
                    name: SlaticoIconName.home,
                    style: SlaticoStyle.duotone,
                    size: 24,
                    color: Colors.black,
                    secondaryColor: Colors.blue,
                    secondaryOpacity: 0.25,
                  ),
                  SlaticoIcon(
                    name: SlaticoIconName.shield,
                    style: SlaticoStyle.color,
                    size: 32,
                    semanticLabel: 'Verified Shield',
                  ),
                ],
              ),
            ),
          ),
        ),
      );

      expect(find.byType(Icon), findsNWidgets(2));
      expect(find.byType(SlaticoIcon), findsNWidgets(3));
      expect(find.bySemanticsLabel('Verified Shield'), findsOneWidget);
    });
  });
}
