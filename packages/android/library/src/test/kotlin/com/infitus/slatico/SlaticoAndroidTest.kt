package com.infitus.slatico

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SlaticoAndroidTest {
    private val familyCount = SlaticoDrawables.FAMILY_COUNT

    @Test
    fun catalogCountsAreConsistent() {
        assertEquals(familyCount, SlaticoIconName.entries.size)
        assertEquals(7, SlaticoStyle.entries.size)
        assertEquals(familyCount * 7, SlaticoDrawables.TOTAL_VARIANTS)
    }

    @Test
    fun resolvesEveryDrawableResourceIdByName() {
        // Compares against R.drawable by name, so a misaligned lookup table cannot pass.
        val drawables = Class.forName("com.infitus.slatico.R\$drawable")
        for (icon in SlaticoIconName.entries) {
            for (style in SlaticoStyle.entries) {
                val resourceName = icon.drawableResourceName(style)
                val resId = SlaticoDrawables.of(icon, style)
                assertTrue("Resource ID should be non-zero for $resourceName", resId != 0)
                assertEquals(resourceName, drawables.getField(resourceName).getInt(null), resId)
            }
        }
    }

    @Test
    fun resolvesIconsByKebabSlugAndStyle() {
        assertEquals(SlaticoIconName.BELL, SlaticoIconName.fromKebabName("bell"))
        assertEquals(SlaticoIconName.TREND_UP, SlaticoIconName.fromKebabName("trend-up"))
        assertEquals(SlaticoIconName.CLOUD_CHECK, SlaticoIconName.fromKebabName("cloud-check"))

        val bellRegular = SlaticoDrawables.fromKebabName("bell", SlaticoStyle.REGULAR)
        assertNotNull(bellRegular)
        assertEquals(SlaticoDrawables.Bell.regular, bellRegular)
    }

    @Test
    fun everyIconHasDuotoneAndColorLayers() {
        for (icon in SlaticoIconName.entries) {
            assertTrue("Duotone layers for ${icon.kebabName}", SlaticoDuotoneVectors.layersFor(icon).isNotEmpty())
            assertTrue("Color layers for ${icon.kebabName}", SlaticoColorVectors.layersFor(icon).isNotEmpty())
        }
        // Line icons may be single-tone; an enclosed shape such as the bell keeps its second tone.
        assertTrue(SlaticoDuotoneVectors.layersFor(SlaticoIconName.BELL).any { it.isSecondaryTone })
    }

    @Test
    fun excludesDemoIconsFromCatalog() {
        val slugs = SlaticoIconName.entries.map { it.kebabName }.toSet()
        assertFalse(slugs.contains("cube"))
        assertFalse(slugs.contains("sparkle"))
        assertFalse(slugs.contains("sparkles"))
    }
}
