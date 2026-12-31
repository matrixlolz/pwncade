export default [
  {
    in: 'JavaScript',
    find: /\bfind\w*\((?!.*\breq\.(?:user|session|auth)\b).*\breq\.(?:params|query|body)\b/,
    ask: 'This loads a thing by an id from the request. Where is the check that it belongs to the current user?',
    yes: [
      'const order = await Order.findById(req.params.id);',
      'const order = orders.find(order => order.id === Number(req.params.id));',
      'prisma.order.findUnique({ where: { id: req.params.id } })',
    ],
    no: ['Order.findOne({ id: req.params.id, owner: req.user.id })', 'const settings = await Settings.findOne({ name: "site" });'],
  },
  {
    in: 'Python',
    find: /\b(?:get_object_or_404\(|objects\.get\()(?!.*\b(?:user|owner|team|tenant)\b).*\b(?:pk|id)\s*=/,
    ask: 'This loads a thing by its id. Where is the check that it belongs to the current user?',
    yes: ['order = get_object_or_404(Order, pk=order_id)', 'order = Order.objects.get(id=order_id)'],
    no: ['order = get_object_or_404(Order, pk=order_id, user=request.user)', 'site = Site.objects.get(name="shop")'],
  },
];
