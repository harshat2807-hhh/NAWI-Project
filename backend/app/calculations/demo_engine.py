from decimal import Decimal, InvalidOperation

DEMO_RULE_VERSION='DEMO_UNVERIFIED_NO_OIML_MPE'

class DemonstrationCalculation:
    """Safe illustrative arithmetic only. It never returns an OIML compliance decision."""
    def calculate(self, observations: list[dict]) -> dict:
        if not observations:
            return {'status':'MISSING_DATA','rule_version':DEMO_RULE_VERSION,'explanation':'No observations supplied.'}
        errors=[]
        for row in observations:
            try:
                indication=Decimal(str(row['indication']))
                reference=Decimal(str(row['reference_value']))
                errors.append(indication-reference)
            except (KeyError, InvalidOperation, TypeError):
                return {'status':'NOT_EVALUATED','rule_version':DEMO_RULE_VERSION,'explanation':'Missing or invalid indication/reference value.'}
        return {'status':'NOT_EVALUATED','rule_version':DEMO_RULE_VERSION,'errors':[str(x) for x in errors], 'explanation':'Illustrative error arithmetic only; verified OIML limits and rounding rules were not applied.'}
