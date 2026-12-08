import unittest
from backend.main import analyze_spring_rk4, BUILTIN_PRESETS


class TestSpringLabBackend(unittest.TestCase):
    def test_builtin_presets_present(self):
        self.assertGreaterEqual(len(BUILTIN_PRESETS), 6)

    def test_analyze_spring_rk4(self):
        result = analyze_spring_rk4(stiffness=360, damping=12, mass=1.0, velocity=2.0)
        self.assertEqual(result["metrics"]["regime"], "Underdamped")
        self.assertGreater(result["metrics"]["overshootPct"], 5.0)
        self.assertTrue(result["cssLinear"].startswith("linear(0, "))
        self.assertTrue(result["cssLinear"].endswith(", 1)"))


if __name__ == "__main__":
    unittest.main()
