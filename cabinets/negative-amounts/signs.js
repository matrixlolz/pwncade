export default [
  {
    in: 'JavaScript',
    find: /\b(?:Number|parseInt|parseFloat)\(\s*req\.(?:body|query|params)\.\w*(?:amount|quantity|qty|count|price|total|points|credits|tokens)/i,
    ask: 'What happens with -1, 0.5, NaN and 1e9? Is there a check before this number touches a balance or a total?',
    yes: ['const amount = Number(req.body.amount);', 'const n = parseInt(req.query.quantity, 10);'],
    no: ['const page = Number(req.query.page);', 'const amount = positiveInteger(req.body.amount);'],
  },
  {
    in: 'Python',
    find: /\b(?:int|float|Decimal)\(\s*request\.(?:form|args|json|POST|GET|data)\b.*(?:amount|quantity|qty|count|price|total|points|credits|tokens)/i,
    ask: 'What happens with -1, "nan" and 1e9? Is there a check before this number touches a balance or a total?',
    yes: ['amount = int(request.form["amount"])', "quantity = float(request.POST.get('quantity'))"],
    no: ['page = int(request.args["page"])', 'amount = form.cleaned_data["amount"]'],
  },
];
