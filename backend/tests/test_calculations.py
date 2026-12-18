from app.calculations.demo_engine import DemonstrationCalculation, DEMO_RULE_VERSION

def test_missing_data_is_not_evaluated():
    result=DemonstrationCalculation().calculate([])
    assert result['status']=='MISSING_DATA'
    assert result['rule_version']==DEMO_RULE_VERSION

def test_demo_error_arithmetic_is_not_compliance():
    result=DemonstrationCalculation().calculate([{'indication':10.2,'reference_value':10.0}])
    assert result['status']=='NOT_EVALUATED'
    assert result['errors']==['0.2']

def test_invalid_observation_is_not_evaluated():
    result=DemonstrationCalculation().calculate([{'indication':'bad','reference_value':10}])
    assert result['status']=='NOT_EVALUATED'
