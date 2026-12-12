---
title: "How to Plan a Product Configurator for Your Website"
published: "2026-10-05"
updated: "2026-12-12"
description: "Plan the rules behind a product configurator: valid options, prices, availability, saved choices and a clear handoff into an enquiry or order."
slug: "product-configurator-planning"
audience: "Product businesses planning a website where customers select options or assemble a specification."
category: "design"
topic: "Product configurator planning"
label: "Configurator planning"
service: "websites"
concept: "luma"
related: "interactive-product-websites,product-finder-website,ecommerce-website-planning"
order: "7"
---

# How to Plan a Product Configurator for Your Website

To plan a product configurator, write out one order your team could fulfil. List the choices that affect what you supply, how much it costs and when it can be ready. Then try changing one choice at a time.

For a Cheltenham maker or specialist retailer, those rules may already live in a spreadsheet or in the owner's knowledge. Before commissioning the interface, collect them in a form that someone else can follow. A website cannot reliably sell combinations that the business has not defined.

[Try changing the lamp finish in LUMA](../../concepts/luma/). In this fictional lighting demo, which settings would you put on a real order?

## Decide what the completed configuration means

Begin with the final action. Does the visitor receive an indicative specification, request a quotation, reserve stock or place an order? These are different deliverables.

An enquiry tool might send a set of preferences for your team to review. An ordering tool needs confirmed product identifiers, valid prices, availability and a reliable connection to the system that accepts the order. Make the wording on the button match what actually happens.

The LUMA lighting concept illustrates the presentation layer. Visitors choose a finish and shade shape, adjust the displayed brightness and save a combination in their browser. On larger screens with motion enabled, its 3D scene also reveals the parts through scrolling. It is a fictional demonstration, with no pricing, inventory or ordering system.

## Separate saleable options from viewing controls

Try a Graphite finish with a Dome shade in LUMA. Move the brightness slider from 70% to 40%, then change the shade to Pleat.

Imagine a maker who stocks each shape separately and fits the same dimmer to every lamp. The order would now read **Graphite, Pleat**. The team would need to check stock for that shade. The brightness setting only changes the preview, so it can stay out of the order.

List the choices and classify their effects:

- Does this choice change the product identifier?
- Does it change the price or delivery estimate?
- Does it require another option?
- Does it make an existing choice unavailable?
- Is it simply changing the preview?

This prevents the visual model from becoming the accidental source of business logic. Your stock or product catalogue should still identify what the visitor is actually requesting.

## Define valid combinations and helpful explanations

Write down the compatibility rules before building the controls. Imagine a furniture maker who offers a wide base only with larger table tops. If someone chooses a small top after picking that base, show which bases still fit and let them keep their other choices. Test the rule with the person who prepares orders.

Decide whether unavailable choices should be hidden or shown with an explanation. If changing a material would remove a previously selected option, make that consequence clear before the visitor continues.

Include a recovery route. Customers should be able to change their minds without losing every choice, and they should not reach the final step with a combination that cannot be supplied.

Prepare examples of valid, invalid and borderline configurations. These give the developer and the product expert something concrete to review together.

## Agree where prices and availability come from

Identify the system that holds the current information and the person responsible for it. Avoid maintaining one price list for the website and another for the team unless there is a deliberate process keeping them aligned.

For quotation requests, explain what is provisional and what the team will confirm. For orders, decide when the final price and availability are checked and what happens if they change while someone is choosing.

Visible form checks are useful, but they do not replace checks in the system accepting the request. [MDN's validation guidance](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation) explains why browser validation can be bypassed and must be backed by server-side validation. In a commercial configurator, that includes verifying the allowed combination and authoritative price.

## Make the handoff readable

The final summary should identify the selected product and options in language both the customer and your team understand. Include relevant quantities, measurements and references, with a way to correct them.

Think through the next person who sees the configuration. Does a salesperson receive a clear enquiry? Can the fulfilment team distinguish the variants? Will a customer recognise the same choices in their confirmation?

Saving a choice locally is a separate feature. Browser storage can preserve information between visits, as [MDN describes for localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), but a browser-saved combination is not an order, stock reservation or shared account record. Choose the persistence method that matches the promise you make.

## Keep the catalogue understandable outside the tool

Product information should also exist as readable page content. Visitors need descriptions, dimensions and relevant delivery information without having to operate every control.

If real variants are sold online, discuss their page addresses and search presentation as part of the catalogue design. [Google's product-variant guidance](https://developers.google.com/search/docs/appearance/structured-data/product-variants) describes how related products can be represented using variant and group information. That work depends on accurate catalogue data; adding structured data does not create the missing product rules.

## Start with a representative slice of the range

A useful prototype includes one common configuration and one awkward rule. An attractive example where every option works with everything else can hide the difficult part of the project.

Review the visual experience, the invalid-choice explanations and the final handoff together. Then decide how to extend it across the range. The [interactive product guide](../interactive-product-websites/) covers choosing a presentation style; the [ecommerce planning guide](../ecommerce-website-planning/) covers the wider shop.

[Tell James which product customers can configure and give one combination you cannot supply](../../#contact). Include whether the final choice should create a quote request or a paid order.
